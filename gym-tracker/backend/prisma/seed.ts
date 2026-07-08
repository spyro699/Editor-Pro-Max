/**
 * Seed de la base de datos: músculos, equipamiento, catálogo de logros
 * y biblioteca de ejercicios. En producción la biblioteca completa (1000+)
 * se importa desde el dataset curado (data/exercises.json, licenciado);
 * aquí se siembra un subconjunto representativo para desarrollo.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const MUSCLES = [
  ['chest', 'Pectoral', 'upper'], ['lats', 'Dorsal', 'upper'], ['traps', 'Trapecio', 'upper'],
  ['front-delts', 'Deltoide anterior', 'upper'], ['side-delts', 'Deltoide lateral', 'upper'],
  ['rear-delts', 'Deltoide posterior', 'upper'], ['biceps', 'Bíceps', 'upper'],
  ['triceps', 'Tríceps', 'upper'], ['forearms', 'Antebrazo', 'upper'],
  ['abs', 'Abdomen', 'core'], ['obliques', 'Oblicuos', 'core'], ['lower-back', 'Lumbar', 'core'],
  ['quads', 'Cuádriceps', 'lower'], ['hamstrings', 'Isquiosurales', 'lower'],
  ['glutes', 'Glúteo', 'lower'], ['calves', 'Gemelo', 'lower'], ['adductors', 'Aductores', 'lower'],
] as const;

const EQUIPMENT = [
  ['barbell', 'Barra'], ['dumbbell', 'Mancuernas'], ['cable', 'Polea'], ['machine', 'Máquina'],
  ['smith', 'Multipower'], ['kettlebell', 'Kettlebell'], ['bodyweight', 'Peso corporal'],
  ['bands', 'Bandas'], ['ez-bar', 'Barra EZ'], ['trap-bar', 'Barra hexagonal'],
] as const;

// [slug, nombre, equipo, tipo, dificultad, primarios, secundarios]
const EXERCISES: Array<[string, string, string, string, string, string[], string[]]> = [
  ['barbell-bench-press', 'Press banca con barra', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['chest'], ['triceps', 'front-delts']],
  ['barbell-back-squat', 'Sentadilla trasera', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['quads', 'glutes'], ['hamstrings', 'lower-back']],
  ['conventional-deadlift', 'Peso muerto convencional', 'barbell', 'COMPOUND', 'ADVANCED', ['hamstrings', 'glutes'], ['lower-back', 'traps', 'forearms']],
  ['overhead-press', 'Press militar', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['front-delts'], ['triceps', 'side-delts']],
  ['barbell-row', 'Remo con barra', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['lats'], ['biceps', 'rear-delts', 'traps']],
  ['pull-up', 'Dominadas', 'bodyweight', 'COMPOUND', 'INTERMEDIATE', ['lats'], ['biceps', 'forearms']],
  ['push-up', 'Flexiones', 'bodyweight', 'COMPOUND', 'BEGINNER', ['chest'], ['triceps', 'front-delts']],
  ['dumbbell-incline-press', 'Press inclinado con mancuernas', 'dumbbell', 'COMPOUND', 'INTERMEDIATE', ['chest'], ['front-delts', 'triceps']],
  ['lat-pulldown', 'Jalón al pecho', 'cable', 'COMPOUND', 'BEGINNER', ['lats'], ['biceps']],
  ['seated-cable-row', 'Remo en polea baja', 'cable', 'COMPOUND', 'BEGINNER', ['lats'], ['biceps', 'rear-delts']],
  ['leg-press', 'Prensa de piernas', 'machine', 'COMPOUND', 'BEGINNER', ['quads', 'glutes'], ['hamstrings']],
  ['romanian-deadlift', 'Peso muerto rumano', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['hamstrings'], ['glutes', 'lower-back']],
  ['walking-lunge', 'Zancadas caminando', 'dumbbell', 'COMPOUND', 'INTERMEDIATE', ['quads', 'glutes'], ['hamstrings']],
  ['dumbbell-lateral-raise', 'Elevaciones laterales', 'dumbbell', 'ISOLATION', 'BEGINNER', ['side-delts'], []],
  ['cable-lateral-raise', 'Elevaciones laterales en polea', 'cable', 'ISOLATION', 'BEGINNER', ['side-delts'], []],
  ['ez-bar-curl', 'Curl con barra EZ', 'ez-bar', 'ISOLATION', 'BEGINNER', ['biceps'], ['forearms']],
  ['hammer-curl', 'Curl martillo', 'dumbbell', 'ISOLATION', 'BEGINNER', ['biceps'], ['forearms']],
  ['triceps-pushdown', 'Extensión de tríceps en polea', 'cable', 'ISOLATION', 'BEGINNER', ['triceps'], []],
  ['skull-crusher', 'Press francés', 'ez-bar', 'ISOLATION', 'INTERMEDIATE', ['triceps'], []],
  ['leg-extension', 'Extensión de cuádriceps', 'machine', 'ISOLATION', 'BEGINNER', ['quads'], []],
  ['leg-curl', 'Curl femoral', 'machine', 'ISOLATION', 'BEGINNER', ['hamstrings'], []],
  ['standing-calf-raise', 'Elevación de gemelos de pie', 'machine', 'ISOLATION', 'BEGINNER', ['calves'], []],
  ['cable-fly', 'Cruce de poleas', 'cable', 'ISOLATION', 'BEGINNER', ['chest'], ['front-delts']],
  ['face-pull', 'Face pull', 'cable', 'ISOLATION', 'BEGINNER', ['rear-delts'], ['traps']],
  ['hip-thrust', 'Hip thrust', 'barbell', 'COMPOUND', 'INTERMEDIATE', ['glutes'], ['hamstrings']],
  ['plank', 'Plancha', 'bodyweight', 'ISOLATION', 'BEGINNER', ['abs'], ['obliques']],
  ['hanging-leg-raise', 'Elevación de piernas colgado', 'bodyweight', 'ISOLATION', 'INTERMEDIATE', ['abs'], ['obliques', 'forearms']],
  ['goblet-squat', 'Sentadilla goblet', 'dumbbell', 'COMPOUND', 'BEGINNER', ['quads', 'glutes'], []],
  ['kettlebell-swing', 'Swing con kettlebell', 'kettlebell', 'COMPOUND', 'INTERMEDIATE', ['glutes', 'hamstrings'], ['lower-back']],
  ['dips', 'Fondos en paralelas', 'bodyweight', 'COMPOUND', 'INTERMEDIATE', ['chest', 'triceps'], ['front-delts']],
];

const ACHIEVEMENTS: Array<[string, string, string, string, number, string]> = [
  ['first-workout', 'Primer paso', 'Completa tu primer entrenamiento', '🏁', 50, 'bronze'],
  ['streak-7', 'Semana de hierro', 'Racha de 7 días', '🔥', 100, 'bronze'],
  ['streak-30', 'Mes imparable', 'Racha de 30 días', '🔥', 300, 'silver'],
  ['streak-365', 'Año de leyenda', 'Racha de 365 días', '👑', 2000, 'gold'],
  ['first-pr', 'Rompe-límites', 'Consigue tu primer récord personal', '🏆', 75, 'bronze'],
  ['pr-50', 'Coleccionista de récords', '50 récords personales', '🏆', 500, 'silver'],
  ['volume-100k', 'Club 100.000 kg', 'Levanta 100.000 kg acumulados', '🏋️', 400, 'silver'],
  ['volume-1m', 'Club del millón', 'Levanta 1.000.000 kg acumulados', '💎', 1500, 'gold'],
  ['workouts-100', 'Centenario', '100 entrenamientos completados', '💯', 500, 'silver'],
  ['early-bird', 'Madrugador', '10 entrenos antes de las 7:00', '🌅', 150, 'bronze'],
];

async function main() {
  for (const [slug, name, bodyPart] of MUSCLES) {
    await prisma.muscle.upsert({ where: { slug }, create: { slug, name, bodyPart }, update: { name, bodyPart } });
  }
  for (const [slug, name] of EQUIPMENT) {
    await prisma.equipment.upsert({ where: { slug }, create: { slug, name }, update: { name } });
  }

  const equipmentBySlug = Object.fromEntries(
    (await prisma.equipment.findMany()).map((e) => [e.slug, e.id]),
  );
  const muscleBySlug = Object.fromEntries((await prisma.muscle.findMany()).map((m) => [m.slug, m.id]));

  for (const [slug, name, equipment, type, difficulty, primary, secondary] of EXERCISES) {
    const exercise = await prisma.exercise.upsert({
      where: { slug },
      create: {
        slug,
        name,
        equipmentId: equipmentBySlug[equipment],
        type: type as never,
        difficulty: difficulty as never,
        instructions: [`Colócate en la posición inicial de ${name.toLowerCase()}.`, 'Ejecuta la fase concéntrica con control.', 'Vuelve a la posición inicial controlando la excéntrica.'],
        commonMistakes: ['Usar impulso en lugar de control', 'Rango de movimiento incompleto'],
        tips: ['Prioriza la técnica sobre el peso', 'Respira: exhala en el esfuerzo'],
      },
      update: { name },
    });
    await prisma.exerciseMuscle.deleteMany({ where: { exerciseId: exercise.id } });
    await prisma.exerciseMuscle.createMany({
      data: [
        ...primary.map((m) => ({ exerciseId: exercise.id, muscleId: muscleBySlug[m], isPrimary: true })),
        ...secondary.map((m) => ({ exerciseId: exercise.id, muscleId: muscleBySlug[m], isPrimary: false })),
      ],
    });
  }

  for (const [slug, name, description, icon, xpReward, tier] of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug },
      create: { slug, name, description, icon, xpReward, tier },
      update: { name, description, icon, xpReward, tier },
    });
  }

  console.log(`Seed completado: ${MUSCLES.length} músculos, ${EQUIPMENT.length} equipos, ${EXERCISES.length} ejercicios, ${ACHIEVEMENTS.length} logros.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
