import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ironflow/features/workout/application/workout_view_model.dart';

void main() {
  late ProviderContainer container;

  setUp(() => container = ProviderContainer());
  tearDown(() => container.dispose());

  group('WorkoutViewModel', () {
    test('completar una serie la marca y arranca el timer de descanso', () {
      final vm = container.read(workoutProvider.notifier);
      vm.completeSet(0, 0);

      final state = container.read(workoutProvider);
      expect(state.exercises[0].sets[0].completed, true);
      expect(state.timer.isRunning, true);
      expect(state.completedSets, 1);
    });

    test('detecta PR offline cuando el e1RM supera el mejor histórico', () {
      final vm = container.read(workoutProvider.notifier);
      // Sube el peso muy por encima del bestE1rm de demo (101.2).
      for (var i = 0; i < 20; i++) {
        vm.adjustWeight(0, 0, 2.5); // 80 → 130 kg
      }
      vm.completeSet(0, 0);

      final state = container.read(workoutProvider);
      expect(state.exercises[0].sets[0].isPr, true);
      expect(state.lastPr, isNotNull);
    });

    test('completar sin superar el histórico no es PR', () {
      final vm = container.read(workoutProvider.notifier);
      vm.adjustWeight(0, 0, -2.5); // 77,5 kg × 8 < e1RM histórico
      vm.completeSet(0, 0);
      expect(container.read(workoutProvider).exercises[0].sets[0].isPr, false);
    });

    test('el peso no baja de 0 y las reps no bajan de 0', () {
      final vm = container.read(workoutProvider.notifier);
      for (var i = 0; i < 50; i++) {
        vm.adjustWeight(0, 0, -2.5);
        vm.adjustReps(0, 0, -1);
      }
      final set = container.read(workoutProvider).exercises[0].sets[0];
      expect(set.weightKg, 0);
      expect(set.reps, 0);
    });

    test('completar una serie ya completada es no-op (idempotencia UI)', () {
      final vm = container.read(workoutProvider.notifier);
      vm.completeSet(0, 0);
      final before = container.read(workoutProvider).completedSets;
      vm.completeSet(0, 0);
      expect(container.read(workoutProvider).completedSets, before);
    });
  });
}
