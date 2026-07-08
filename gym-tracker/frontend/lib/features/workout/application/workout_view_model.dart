import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import '../domain/e1rm.dart';
import '../domain/rest_timer.dart';

/// Estado inmutable de la sesión activa (MVVM: la vista solo observa esto).
class WorkoutState {
  const WorkoutState({
    required this.startedAt,
    required this.exercises,
    required this.activeExerciseIndex,
    required this.timer,
    this.lastPr,
  });

  final DateTime startedAt;
  final List<ExerciseEntry> exercises;
  final int activeExerciseIndex;
  final RestTimer timer;

  /// Último PR conseguido (la vista lanza confeti + haptic y lo limpia).
  final PrCelebration? lastPr;

  ExerciseEntry get activeExercise => exercises[activeExerciseIndex];
  int get totalSets => exercises.fold(0, (a, e) => a + e.sets.length);
  int get completedSets =>
      exercises.fold(0, (a, e) => a + e.sets.where((s) => s.completed).length);

  WorkoutState copyWith({
    List<ExerciseEntry>? exercises,
    int? activeExerciseIndex,
    RestTimer? timer,
    PrCelebration? lastPr,
    bool clearPr = false,
  }) =>
      WorkoutState(
        startedAt: startedAt,
        exercises: exercises ?? this.exercises,
        activeExerciseIndex: activeExerciseIndex ?? this.activeExerciseIndex,
        timer: timer ?? this.timer,
        lastPr: clearPr ? null : (lastPr ?? this.lastPr),
      );
}

class ExerciseEntry {
  const ExerciseEntry({
    required this.id,
    required this.name,
    required this.restSeconds,
    required this.sets,
    this.previousLabel,
    this.bestE1rm = 0,
  });

  final String id;
  final String name;
  final int restSeconds;
  final List<SetEntry> sets;

  /// "Anterior: 4×8 @80kg" — el dato que evita teclear (H1 de UX research).
  final String? previousLabel;
  final double bestE1rm;

  ExerciseEntry copyWith({List<SetEntry>? sets}) => ExerciseEntry(
        id: id,
        name: name,
        restSeconds: restSeconds,
        sets: sets ?? this.sets,
        previousLabel: previousLabel,
        bestE1rm: bestE1rm,
      );
}

class SetEntry {
  const SetEntry({
    required this.setNumber,
    required this.weightKg,
    required this.reps,
    this.completed = false,
    this.isPr = false,
  });

  final int setNumber;
  final double weightKg;
  final int reps;
  final bool completed;
  final bool isPr;

  SetEntry copyWith({double? weightKg, int? reps, bool? completed, bool? isPr}) => SetEntry(
        setNumber: setNumber,
        weightKg: weightKg ?? this.weightKg,
        reps: reps ?? this.reps,
        completed: completed ?? this.completed,
        isPr: isPr ?? this.isPr,
      );
}

class PrCelebration {
  const PrCelebration({required this.exerciseName, required this.label});
  final String exerciseName;
  final String label;
}

/// ViewModel de la sesión activa. En la app real escribe cada set en Drift
/// (+ outbox para sync) — aquí la lógica de interacción está completa
/// y la persistencia se inyecta por repositorio.
class WorkoutViewModel extends Notifier<WorkoutState> {
  static const _uuid = Uuid();

  @override
  WorkoutState build() => _demoSession();

  /// 1 TOQUE: completa la serie activa con sus valores precargados,
  /// detecta PR offline y arranca el timer de descanso automáticamente.
  void completeSet(int exerciseIndex, int setIndex) {
    final exercise = state.exercises[exerciseIndex];
    final set = exercise.sets[setIndex];
    if (set.completed) return;

    final isPr = epley1Rm(set.weightKg, set.reps) > exercise.bestE1rm;
    final updatedSets = [...exercise.sets];
    updatedSets[setIndex] = set.copyWith(completed: true, isPr: isPr);

    final updatedExercises = [...state.exercises];
    updatedExercises[exerciseIndex] = exercise.copyWith(sets: updatedSets);

    state = state.copyWith(
      exercises: updatedExercises,
      timer: state.timer.start(Duration(seconds: exercise.restSeconds)),
      lastPr: isPr
          ? PrCelebration(
              exerciseName: exercise.name,
              label:
                  '${set.weightKg.toStringAsFixed(set.weightKg % 1 == 0 ? 0 : 1)} kg × ${set.reps}',
            )
          : null,
    );
    // TODO(repo): persistir SetLog en Drift + outbox (id: _uuid.v7()).
  }

  /// Steppers ±2,5 kg / ±1 rep: edición sin teclado (thumb zone).
  void adjustWeight(int exerciseIndex, int setIndex, double deltaKg) {
    _updateSet(exerciseIndex, setIndex, (s) {
      final next = (s.weightKg + deltaKg).clamp(0.0, 999.0);
      return s.copyWith(weightKg: (next * 4).roundToDouble() / 4);
    });
  }

  void adjustReps(int exerciseIndex, int setIndex, int delta) {
    _updateSet(
      exerciseIndex, setIndex,
      (s) => s.copyWith(reps: (s.reps + delta).clamp(0, 200)),
    );
  }

  void selectExercise(int index) =>
      state = state.copyWith(activeExerciseIndex: index);

  void adjustTimer(Duration delta) => state = state.copyWith(timer: state.timer.adjust(delta));
  void skipTimer() => state = state.copyWith(timer: RestTimer.idle);
  void clearPrCelebration() => state = state.copyWith(clearPr: true);

  void _updateSet(int exerciseIndex, int setIndex, SetEntry Function(SetEntry) fn) {
    final exercise = state.exercises[exerciseIndex];
    final sets = [...exercise.sets];
    sets[setIndex] = fn(sets[setIndex]);
    final exercises = [...state.exercises];
    exercises[exerciseIndex] = exercise.copyWith(sets: sets);
    state = state.copyWith(exercises: exercises);
  }

  /// Sesión de demostración (en producción: snapshot de la rutina desde Drift).
  static WorkoutState _demoSession() => WorkoutState(
        startedAt: DateTime.now(),
        activeExerciseIndex: 0,
        timer: RestTimer.idle,
        exercises: [
          ExerciseEntry(
            id: _uuid.v4(),
            name: 'Press banca con barra',
            restSeconds: 150,
            previousLabel: 'Anterior: 4×8 @ 80 kg',
            bestE1rm: 101.2,
            sets: List.generate(
                4, (i) => SetEntry(setNumber: i + 1, weightKg: 80, reps: 8)),
          ),
          ExerciseEntry(
            id: _uuid.v4(),
            name: 'Press inclinado con mancuernas',
            restSeconds: 120,
            previousLabel: 'Anterior: 3×10 @ 28 kg',
            bestE1rm: 37.3,
            sets: List.generate(
                3, (i) => SetEntry(setNumber: i + 1, weightKg: 28, reps: 10)),
          ),
          ExerciseEntry(
            id: _uuid.v4(),
            name: 'Cruce de poleas',
            restSeconds: 90,
            previousLabel: 'Anterior: 3×12 @ 15 kg',
            bestE1rm: 21,
            sets: List.generate(
                3, (i) => SetEntry(setNumber: i + 1, weightKg: 15, reps: 12)),
          ),
        ],
      );
}

final workoutProvider =
    NotifierProvider<WorkoutViewModel, WorkoutState>(WorkoutViewModel.new);
