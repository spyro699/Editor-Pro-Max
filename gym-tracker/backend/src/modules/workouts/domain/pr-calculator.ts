/**
 * Lógica pura de récords personales. Sin dependencias de framework ni BD
 * (Clean Architecture: testeable en aislamiento, compartible conceptualmente
 * con el cliente Flutter, que implementa las mismas fórmulas para PRs offline).
 */

export type PrKind = 'WEIGHT' | 'REPS' | 'VOLUME' | 'E1RM';

export interface SetPerformance {
  weightKg: number;
  reps: number;
  setType: 'NORMAL' | 'WARMUP' | 'DROP' | 'FAILURE' | 'AMRAP';
}

export interface ExerciseBests {
  maxWeightKg: number;
  maxReps: number;
  maxVolumeKg: number; // peso × reps de una serie
  maxE1rm: number;
}

export interface PrResult {
  kind: PrKind;
  value: number;
  previous: number;
}

/**
 * e1RM por fórmula de Epley: w · (1 + r/30).
 * Para 1 rep devuelve el peso tal cual. Fiable hasta ~12 reps;
 * por encima el valor se acota (las fórmulas divergen y generarían PRs falsos).
 */
export function epley1Rm(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  const cappedReps = Math.min(reps, 12);
  return round1(weightKg * (1 + cappedReps / 30));
}

/**
 * Compara una serie contra los mejores históricos del ejercicio y
 * devuelve los PRs conseguidos. Las series de calentamiento no puntúan.
 */
export function detectPrs(set: SetPerformance, bests: ExerciseBests): PrResult[] {
  if (set.setType === 'WARMUP' || set.reps <= 0 || set.weightKg < 0) return [];

  const prs: PrResult[] = [];
  const volume = round1(set.weightKg * set.reps);
  const e1rm = epley1Rm(set.weightKg, set.reps);

  if (set.weightKg > bests.maxWeightKg) {
    prs.push({ kind: 'WEIGHT', value: set.weightKg, previous: bests.maxWeightKg });
  }
  if (set.reps > bests.maxReps) {
    prs.push({ kind: 'REPS', value: set.reps, previous: bests.maxReps });
  }
  if (volume > bests.maxVolumeKg) {
    prs.push({ kind: 'VOLUME', value: volume, previous: bests.maxVolumeKg });
  }
  if (e1rm > bests.maxE1rm) {
    prs.push({ kind: 'E1RM', value: e1rm, previous: bests.maxE1rm });
  }
  return prs;
}

/** Volumen total de una sesión: Σ (peso × reps), excluyendo calentamientos. */
export function sessionVolume(sets: SetPerformance[]): number {
  return round1(
    sets
      .filter((s) => s.setType !== 'WARMUP')
      .reduce((acc, s) => acc + s.weightKg * s.reps, 0),
  );
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
