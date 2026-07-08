import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

export interface SyncMutation {
  mutationId: string;
  entity: string;
  op: 'create' | 'update' | 'delete';
  payload: Record<string, unknown> & { id: string };
  clientTs: string;
}

type MutationStatus = 'applied' | 'duplicate' | 'conflict_resolved' | 'rejected';

// Entidades sincronizables → delegate de Prisma. Cualquier otra se rechaza.
const ENTITY_MODEL: Record<string, string> = {
  routine: 'routine',
  routine_exercise: 'routineExercise',
  set_template: 'setTemplate',
  workout_session: 'workoutSession',
  session_exercise: 'sessionExercise',
  set_log: 'setLog',
  body_metric: 'bodyMetric',
  meal_log: 'mealLog',
  water_log: 'waterLog',
  goal: 'goal',
  progress_photo: 'progressPhoto',
};

// Entidades con FK a user: el payload SIEMPRE se fuerza al usuario autenticado.
const USER_SCOPED = new Set(Object.keys(ENTITY_MODEL));

/**
 * Motor de sincronización offline-first.
 * - push: batch de mutaciones idempotentes (por mutationId) con LWW por clientTs.
 * - pull: delta por updated_at > cursor.
 * Ver docs/03-arquitectura-sistema.md §4.
 */
@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(private readonly prisma: PrismaService) {}

  async push(userId: string, mutations: SyncMutation[]) {
    const results: Array<{ mutationId: string; status: MutationStatus; reason?: string }> = [];

    for (const m of mutations) {
      try {
        results.push({ mutationId: m.mutationId, status: await this.apply(userId, m) });
      } catch (err) {
        this.logger.warn(`Mutación rechazada ${m.mutationId}: ${(err as Error).message}`);
        results.push({ mutationId: m.mutationId, status: 'rejected', reason: (err as Error).message });
      }
    }
    return results;
  }

  private async apply(userId: string, m: SyncMutation): Promise<MutationStatus> {
    const model = ENTITY_MODEL[m.entity];
    if (!model) throw new BadRequestException(`Entidad no sincronizable: ${m.entity}`);
    if (!m.payload?.id) throw new BadRequestException('payload.id requerido');

    const delegate = (this.prisma as unknown as Record<string, any>)[model];
    const clientTs = new Date(m.clientTs);
    // Ownership forzado en servidor: el cliente no elige el userId.
    const data = USER_SCOPED.has(m.entity) ? { ...m.payload, userId } : m.payload;

    const existing = await delegate.findUnique({ where: { id: m.payload.id } });

    switch (m.op) {
      case 'create': {
        if (existing) return 'duplicate'; // idempotencia: replay del outbox
        await delegate.create({ data });
        return 'applied';
      }
      case 'update': {
        if (!existing) {
          // update de algo que aún no llegó (reordenación de batch): upsert
          await delegate.create({ data });
          return 'applied';
        }
        if (existing.userId && existing.userId !== userId) {
          throw new BadRequestException('Recurso de otro usuario');
        }
        // Last-write-wins: solo aplica si el cambio del cliente es más nuevo.
        if (existing.updatedAt && existing.updatedAt > clientTs) return 'conflict_resolved';
        await delegate.update({ where: { id: m.payload.id }, data });
        return 'applied';
      }
      case 'delete': {
        if (!existing) return 'duplicate';
        if (existing.userId && existing.userId !== userId) {
          throw new BadRequestException('Recurso de otro usuario');
        }
        // Soft delete: el resto de dispositivos lo recibe vía pull.
        await delegate.update({ where: { id: m.payload.id }, data: { deletedAt: new Date() } });
        return 'applied';
      }
    }
  }

  /** Delta de cambios del usuario desde el cursor (ISO date). */
  async pull(userId: string, cursor?: string, limit = 500) {
    const since = cursor ? new Date(cursor) : new Date(0);
    const out: Record<string, unknown[]> = {};
    let maxTs = since;

    for (const [entity, model] of Object.entries(ENTITY_MODEL)) {
      const delegate = (this.prisma as unknown as Record<string, any>)[model];
      const rows: Array<{ updatedAt: Date }> = await delegate.findMany({
        where: { userId, updatedAt: { gt: since } },
        orderBy: { updatedAt: 'asc' },
        take: limit,
      });
      if (rows.length > 0) {
        out[entity] = rows;
        const last = rows[rows.length - 1].updatedAt;
        if (last > maxTs) maxTs = last;
      }
    }
    return { data: out, nextCursor: maxTs.toISOString() };
  }
}
