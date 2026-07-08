import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { detectPrs, epley1Rm, sessionVolume } from './domain/pr-calculator';
import { LogSetDto, StartWorkoutDto } from './dto/workout.dto';

@Injectable()
export class WorkoutsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Inicia una sesión copiando (snapshot) la rutina: editar la plantilla después no altera el histórico. */
  async start(userId: string, dto: StartWorkoutDto) {
    const routine = dto.routineId
      ? await this.prisma.routine.findFirst({
          where: { id: dto.routineId, userId, deletedAt: null },
          include: { exercises: { include: { sets: true }, orderBy: { position: 'asc' } } },
        })
      : null;

    return this.prisma.workoutSession.create({
      data: {
        id: dto.id,
        userId,
        routineId: routine?.id ?? null,
        name: dto.name ?? routine?.name ?? 'Entrenamiento libre',
        startedAt: dto.startedAt,
        exercises: routine
          ? {
              create: routine.exercises.map((re) => ({
                id: crypto.randomUUID(),
                exerciseId: re.exerciseId,
                position: re.position,
                groupId: re.groupId,
                groupType: re.groupType,
                restSeconds: re.restSeconds,
                notes: re.notes,
              })),
            }
          : undefined,
      },
      include: { exercises: { include: { exercise: true, sets: true } } },
    });
  }

  /** Registra una serie y detecta PRs en línea (el cliente celebra al instante). */
  async logSet(userId: string, sessionId: string, dto: LogSetDto) {
    const sessionExercise = await this.prisma.sessionExercise.findFirst({
      where: { id: dto.sessionExerciseId, sessionId, session: { userId, status: 'ACTIVE' } },
    });
    if (!sessionExercise) throw new NotFoundException('Ejercicio de sesión no encontrado');

    const bests = await this.exerciseBests(userId, sessionExercise.exerciseId);
    const prs = detectPrs(
      { weightKg: dto.weightKg, reps: dto.reps, setType: dto.setType ?? 'NORMAL' },
      bests,
    );

    const setLog = await this.prisma.setLog.create({
      data: {
        id: dto.id,
        sessionExerciseId: dto.sessionExerciseId,
        userId,
        exerciseId: sessionExercise.exerciseId,
        setNumber: dto.setNumber,
        setType: dto.setType ?? 'NORMAL',
        weightKg: dto.weightKg,
        reps: dto.reps,
        rpe: dto.rpe,
        rir: dto.rir,
        tempo: dto.tempo,
        restSeconds: dto.restSeconds,
        durationSeconds: dto.durationSeconds,
        notes: dto.notes,
        performedAt: dto.performedAt,
        isPersonalRecord: prs.length > 0,
      },
    });

    if (prs.length > 0) {
      await this.prisma.personalRecord.createMany({
        data: prs.map((pr) => ({
          userId,
          exerciseId: sessionExercise.exerciseId,
          kind: pr.kind,
          value: pr.value,
          setLogId: setLog.id,
          achievedAt: dto.performedAt,
        })),
      });
    }

    return { ...setLog, prs };
  }

  /** Cierra la sesión: totales + resumen. Stats/XP/logros los calculan los workers (evento SessionFinished). */
  async finish(userId: string, sessionId: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id: sessionId, userId },
      include: { exercises: { include: { sets: true } } },
    });
    if (!session) throw new NotFoundException();
    if (session.status !== 'ACTIVE') throw new ForbiddenException('La sesión ya está cerrada');

    const allSets = session.exercises.flatMap((e) =>
      e.sets.map((s) => ({
        weightKg: Number(s.weightKg),
        reps: s.reps,
        setType: s.setType as 'NORMAL' | 'WARMUP' | 'DROP' | 'FAILURE' | 'AMRAP',
      })),
    );
    const finishedAt = new Date();
    const durationSec = Math.round((finishedAt.getTime() - session.startedAt.getTime()) / 1000);
    const totalVolumeKg = sessionVolume(allSets);
    const totalSets = allSets.filter((s) => s.setType !== 'WARMUP').length;

    const updated = await this.prisma.workoutSession.update({
      where: { id: sessionId },
      data: { status: 'FINISHED', finishedAt, durationSec, totalVolumeKg, totalSets },
    });

    const records = await this.prisma.personalRecord.findMany({
      where: { userId, achievedAt: { gte: session.startedAt } },
      include: { exercise: { select: { name: true } } },
    });

    // TODO(worker): publicar SessionFinished en BullMQ → stats diarias, racha, XP, logros.
    return { ...updated, personalRecords: records };
  }

  async history(userId: string, from?: Date, to?: Date, cursor?: string, limit = 20) {
    const sessions = await this.prisma.workoutSession.findMany({
      where: {
        userId,
        deletedAt: null,
        startedAt: { gte: from, lte: to },
        ...(cursor ? { startedAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { startedAt: 'desc' },
      take: limit + 1,
    });
    const hasMore = sessions.length > limit;
    const page = hasMore ? sessions.slice(0, limit) : sessions;
    return { data: page, nextCursor: hasMore ? page.at(-1)!.startedAt.toISOString() : null };
  }

  /** Mejores marcas históricas de un ejercicio (una pasada indexada por (userId, exerciseId)). */
  private async exerciseBests(userId: string, exerciseId: string) {
    const agg = await this.prisma.setLog.aggregate({
      where: { userId, exerciseId, deletedAt: null, setType: { not: 'WARMUP' } },
      _max: { weightKg: true, reps: true },
    });
    const top = await this.prisma.setLog.findMany({
      where: { userId, exerciseId, deletedAt: null, setType: { not: 'WARMUP' } },
      orderBy: { weightKg: 'desc' },
      take: 50,
      select: { weightKg: true, reps: true },
    });
    let maxVolumeKg = 0;
    let maxE1rm = 0;
    for (const s of top) {
      const w = Number(s.weightKg);
      maxVolumeKg = Math.max(maxVolumeKg, w * s.reps);
      maxE1rm = Math.max(maxE1rm, epley1Rm(w, s.reps));
    }
    return {
      maxWeightKg: Number(agg._max.weightKg ?? 0),
      maxReps: agg._max.reps ?? 0,
      maxVolumeKg,
      maxE1rm,
    };
  }
}
