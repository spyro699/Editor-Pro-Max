/// e1RM por Epley, espejo exacto de backend/src/modules/workouts/domain/pr-calculator.ts
/// para poder celebrar PRs OFFLINE sin esperar al servidor.
double epley1Rm(double weightKg, int reps) {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps == 1) return weightKg;
  final capped = reps > 12 ? 12 : reps;
  return ((weightKg * (1 + capped / 30)) * 10).roundToDouble() / 10;
}
