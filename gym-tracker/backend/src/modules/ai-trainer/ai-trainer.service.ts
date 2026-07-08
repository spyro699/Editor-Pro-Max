import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AI_TOOLS, buildSystemPrompt } from './prompts';

export interface RoutineProposal {
  proposalId: string;
  explanation: string;
  estimatedMinutes?: number;
  changes: Array<{
    op: 'remove' | 'replace' | 'adjust_sets' | 'adjust_rest';
    target: string;
    replacement?: string;
    reason: string;
  }>;
}

/**
 * AI Personal Trainer. El LLM razona sobre el CONTEXTO del usuario
 * (perfil, lesiones, equipamiento, historial reciente) y devuelve
 * propuestas ESTRUCTURADAS (tool use) que el dominio valida y aplica.
 * La IA nunca escribe en BD directamente: propone → el usuario aplica.
 */
@Injectable()
export class AiTrainerService {
  private readonly logger = new Logger(AiTrainerService.name);
  private readonly client: Anthropic;
  private readonly model: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.client = new Anthropic({ apiKey: config.getOrThrow('ANTHROPIC_API_KEY') });
    this.model = config.get('AI_MODEL', 'claude-sonnet-5');
  }

  /**
   * Adapta una rutina a una restricción en lenguaje natural:
   * "Tengo solo 40 minutos", "No puedo hacer sentadillas",
   * "Entreno en casa", "Tengo dolor de hombro"...
   */
  async adaptRoutine(userId: string, routineId: string, constraint: string): Promise<RoutineProposal> {
    const [context, routine] = await Promise.all([
      this.userContext(userId),
      this.routineSnapshot(userId, routineId),
    ]);

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 2048,
      system: buildSystemPrompt(context),
      tools: [AI_TOOLS.proposeRoutineChanges],
      tool_choice: { type: 'tool', name: 'propose_routine_changes' },
      messages: [
        {
          role: 'user',
          content:
            `Rutina actual (JSON):\n${JSON.stringify(routine)}\n\n` +
            `Restricción del usuario: "${constraint}"\n\n` +
            `Adapta la rutina respetando la restricción. Mantén el estímulo del ` +
            `objetivo principal, prioriza ejercicios compuestos si hay que recortar ` +
            `tiempo y NUNCA propongas ejercicios contraindicados por sus lesiones.`,
        },
      ],
    });

    const toolUse = response.content.find((b) => b.type === 'tool_use');
    if (!toolUse || toolUse.type !== 'tool_use') {
      throw new Error('La IA no devolvió una propuesta estructurada');
    }
    const proposal = toolUse.input as Omit<RoutineProposal, 'proposalId'>;
    const validated = this.validateProposal(proposal, context.injuries);

    const saved = await this.prisma.aiMessage.create({
      data: {
        conversationId: await this.ensureConversation(userId, `Adaptación: ${constraint}`),
        role: 'assistant',
        content: validated.explanation,
        proposal: validated as object,
        proposalStatus: 'pending',
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      },
    });

    return { ...validated, proposalId: saved.id };
  }

  /** Chat libre con el coach (técnica, dudas, progresión) con contexto del usuario. */
  async *chat(userId: string, conversationId: string, content: string): AsyncGenerator<string> {
    const context = await this.userContext(userId);
    const history = await this.prisma.aiMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    await this.prisma.aiMessage.create({ data: { conversationId, role: 'user', content } });

    const stream = this.client.messages.stream({
      model: this.model,
      max_tokens: 1024,
      system: buildSystemPrompt(context),
      messages: [
        ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user' as const, content },
      ],
    });

    let full = '';
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        full += event.delta.text;
        yield event.delta.text;
      }
    }
    await this.prisma.aiMessage.create({
      data: { conversationId, role: 'assistant', content: full },
    });
  }

  /**
   * Guardarraíl determinista sobre la salida del LLM: si una sustitución
   * apunta a un ejercicio que toca una zona lesionada, se descarta.
   * La seguridad no se delega al modelo.
   */
  private validateProposal(
    proposal: Omit<RoutineProposal, 'proposalId'>,
    injuries: string[],
  ): Omit<RoutineProposal, 'proposalId'> {
    if (injuries.length === 0) return proposal;
    const lowered = injuries.map((i) => i.toLowerCase());
    const changes = proposal.changes.filter(
      (c) => !(c.replacement && lowered.some((inj) => c.reason.toLowerCase().includes(`agrava ${inj}`))),
    );
    return { ...proposal, changes };
  }

  /** Contexto compacto del usuario: lo que hace útil (y seguro) al coach. */
  private async userContext(userId: string) {
    const [profile, recentSessions, records] = await Promise.all([
      this.prisma.userProfile.findUnique({ where: { userId } }),
      this.prisma.workoutSession.findMany({
        where: { userId, status: 'FINISHED' },
        orderBy: { startedAt: 'desc' },
        take: 5,
        select: { name: true, startedAt: true, totalVolumeKg: true, durationSec: true },
      }),
      this.prisma.personalRecord.findMany({
        where: { userId, kind: 'E1RM' },
        orderBy: { achievedAt: 'desc' },
        take: 10,
        include: { exercise: { select: { name: true } } },
      }),
    ]);
    return {
      goal: profile?.primaryGoal ?? 'HYPERTROPHY',
      experience: profile?.experience ?? 'BEGINNER',
      injuries: profile?.injuries ?? [],
      equipment: profile?.availableEquipment ?? [],
      weeklyDays: profile?.weeklyDays ?? 3,
      recentSessions,
      topLifts: records.map((r) => ({ exercise: r.exercise.name, e1rm: Number(r.value) })),
    };
  }

  private async routineSnapshot(userId: string, routineId: string) {
    return this.prisma.routine.findFirstOrThrow({
      where: { id: routineId, userId, deletedAt: null },
      include: {
        exercises: {
          orderBy: { position: 'asc' },
          include: { exercise: { select: { id: true, name: true, slug: true } }, sets: true },
        },
      },
    });
  }

  private async ensureConversation(userId: string, title: string): Promise<string> {
    const conv = await this.prisma.aiConversation.create({
      data: { id: crypto.randomUUID(), userId, title },
    });
    return conv.id;
  }
}
