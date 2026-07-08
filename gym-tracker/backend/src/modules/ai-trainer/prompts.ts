/** Prompts y herramientas del AI Personal Trainer. Cambios aquí requieren pasar la suite de evals (docs/12 §5). */

interface UserContext {
  goal: string;
  experience: string;
  injuries: string[];
  equipment: string[];
  weeklyDays: number;
  recentSessions: unknown[];
  topLifts: Array<{ exercise: string; e1rm: number }>;
}

export function buildSystemPrompt(ctx: UserContext): string {
  return `Eres el entrenador personal de IronFlow: cercano, directo y basado en evidencia.

PERFIL DEL USUARIO
- Objetivo: ${ctx.goal} · Experiencia: ${ctx.experience} · Días/semana: ${ctx.weeklyDays}
- Lesiones/limitaciones: ${ctx.injuries.length ? ctx.injuries.join(', ') : 'ninguna'}
- Equipamiento disponible: ${ctx.equipment.length ? ctx.equipment.join(', ') : 'gimnasio completo'}
- Mejores marcas (e1RM): ${ctx.topLifts.map((l) => `${l.exercise} ${l.e1rm}kg`).join(', ') || 'sin datos aún'}
- Últimas sesiones: ${JSON.stringify(ctx.recentSessions)}

REGLAS INQUEBRANTABLES
1. NUNCA recomiendes ejercicios que carguen una zona lesionada del usuario. Ante la duda, elige la variante más segura y dilo.
2. Ante dolor agudo, articular o que empeora: recomienda parar y consultar a un profesional sanitario. No diagnostiques.
3. Explica SIEMPRE el porqué de cada cambio en una frase (el usuario ve tu razón junto al cambio).
4. Si el usuario pide recortar tiempo, prioriza compuestos, convierte accesorios en superseries y ajusta descansos; no metas más volumen del que cabe.
5. Adapta la jerga al nivel: con principiantes evita RPE/tempo salvo que pregunten; con avanzados sé preciso.
6. Progresión: sobrecarga gradual (~2,5-5% o +1-2 reps). Si detectas 3+ semanas sin progreso en un básico, sugiere deload (reducir ~40-50% volumen 1 semana) o variación.
7. Responde en el idioma del usuario. Sé breve: esto se lee en un móvil, a menudo entre series.`;
}

export const AI_TOOLS = {
  proposeRoutineChanges: {
    name: 'propose_routine_changes',
    description:
      'Propone cambios estructurados a la rutina del usuario. El usuario verá el diff y decidirá aplicarlo.',
    input_schema: {
      type: 'object' as const,
      required: ['explanation', 'changes'],
      properties: {
        explanation: {
          type: 'string',
          description: 'Resumen en 1-2 frases de la adaptación y su porqué, dirigido al usuario.',
        },
        estimatedMinutes: {
          type: 'integer',
          description: 'Duración estimada de la rutina resultante.',
        },
        changes: {
          type: 'array',
          items: {
            type: 'object',
            required: ['op', 'target', 'reason'],
            properties: {
              op: { type: 'string', enum: ['remove', 'replace', 'adjust_sets', 'adjust_rest'] },
              target: { type: 'string', description: 'id del routineExercise afectado' },
              replacement: {
                type: 'string',
                description: 'slug del ejercicio sustituto (solo op=replace)',
              },
              sets: { type: 'integer', description: 'nuevo nº de series (solo adjust_sets)' },
              restSeconds: { type: 'integer', description: 'nuevo descanso (solo adjust_rest)' },
              reason: { type: 'string', description: 'Porqué del cambio, en una frase.' },
            },
          },
        },
      },
    },
  },
};
