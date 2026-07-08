import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../app/theme/app_theme.dart';
import '../../../app/theme/tokens.dart';
import '../application/workout_view_model.dart';

/// Pantalla de entrenamiento activo — la más crítica de la app.
/// Diseño thumb-first: completar serie = 1 toque, steppers gigantes,
/// timer de descanso siempre visible, autocompletado con la sesión anterior.
class ActiveWorkoutScreen extends ConsumerStatefulWidget {
  const ActiveWorkoutScreen({super.key});

  @override
  ConsumerState<ActiveWorkoutScreen> createState() => _ActiveWorkoutScreenState();
}

class _ActiveWorkoutScreenState extends ConsumerState<ActiveWorkoutScreen> {
  late final Timer _ticker;

  @override
  void initState() {
    super.initState();
    // Repinta el timer 1 vez/segundo. Solo esta pantalla observa el tick:
    // el estado del timer es un timestamp objetivo, no depende del ticker.
    _ticker = Timer.periodic(const Duration(seconds: 1), (_) => setState(() {}));
  }

  @override
  void dispose() {
    _ticker.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(workoutProvider);
    final vm = ref.read(workoutProvider.notifier);
    final scheme = Theme.of(context).colorScheme;

    // Celebración de PR: haptic + snackbar dorada (confeti en la app completa).
    ref.listen(workoutProvider, (prev, next) {
      final pr = next.lastPr;
      if (pr != null && prev?.lastPr != pr) {
        HapticFeedback.heavyImpact();
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text('🏆 ¡Nuevo PR! ${pr.exerciseName}: ${pr.label}'),
          backgroundColor: scheme.prGold,
        ));
        vm.clearPrCelebration();
      }
    });

    final elapsed = DateTime.now().difference(state.startedAt);
    final exercise = state.activeExercise;
    final nextSetIndex = exercise.sets.indexWhere((s) => !s.completed);

    return Scaffold(
      appBar: AppBar(
        title: Text(_fmt(elapsed), style: Theme.of(context).textTheme.displaySmall),
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.keyboard_arrow_down_rounded),
          tooltip: 'Minimizar (la sesión sigue activa)',
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        actions: [
          TextButton(onPressed: () {}, child: const Text('Terminar')),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(4),
          child: LinearProgressIndicator(
            value: state.totalSets == 0 ? 0 : state.completedSets / state.totalSets,
          ),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(ForgeTokens.s16),
        children: [
          // Selector horizontal de ejercicios (cambio rápido, requisito UX).
          SizedBox(
            height: 44,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: state.exercises.length,
              separatorBuilder: (_, __) => const SizedBox(width: ForgeTokens.s8),
              itemBuilder: (_, i) {
                final done = state.exercises[i].sets.every((s) => s.completed);
                return ChoiceChip(
                  label: Text(done ? '✓ ${state.exercises[i].name}' : state.exercises[i].name),
                  selected: i == state.activeExerciseIndex,
                  onSelected: (_) => vm.selectExercise(i),
                );
              },
            ),
          ),
          const SizedBox(height: ForgeTokens.s16),
          Text(exercise.name, style: Theme.of(context).textTheme.headlineSmall),
          if (exercise.previousLabel != null)
            Padding(
              padding: const EdgeInsets.only(top: ForgeTokens.s4),
              child: Text(exercise.previousLabel!,
                  style: Theme.of(context)
                      .textTheme
                      .bodyMedium
                      ?.copyWith(color: scheme.onSurfaceVariant)),
            ),
          const SizedBox(height: ForgeTokens.s12),
          for (var i = 0; i < exercise.sets.length; i++)
            _SetRow(
              set: exercise.sets[i],
              isActive: i == nextSetIndex,
              onComplete: () => vm.completeSet(state.activeExerciseIndex, i),
              onWeight: (d) => vm.adjustWeight(state.activeExerciseIndex, i, d),
              onReps: (d) => vm.adjustReps(state.activeExerciseIndex, i, d),
            ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(ForgeTokens.s16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (state.timer.isRunning) _RestTimerPill(state: state, vm: vm),
              const SizedBox(height: ForgeTokens.s12),
              SizedBox(
                height: ForgeTokens.workoutPrimaryButton,
                child: FilledButton(
                  onPressed: nextSetIndex < 0
                      ? null
                      : () => vm.completeSet(state.activeExerciseIndex, nextSetIndex),
                  child: const Text('COMPLETAR SERIE'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  static String _fmt(Duration d) =>
      '${d.inMinutes.toString().padLeft(2, '0')}:${(d.inSeconds % 60).toString().padLeft(2, '0')}';
}

/// Fila de serie: nº · peso (± 2,5) · reps (± 1) · check.
/// Altura 56dp, targets ≥ 48dp, valores tabulares.
class _SetRow extends StatelessWidget {
  const _SetRow({
    required this.set,
    required this.isActive,
    required this.onComplete,
    required this.onWeight,
    required this.onReps,
  });

  final SetEntry set;
  final bool isActive;
  final VoidCallback onComplete;
  final ValueChanged<double> onWeight;
  final ValueChanged<int> onReps;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final valueStyle = Theme.of(context).textTheme.titleMedium?.copyWith(
          fontFeatures: const [FontFeature.tabularFigures()],
        );

    return AnimatedContainer(
      duration: ForgeTokens.durationMicro,
      margin: const EdgeInsets.only(bottom: ForgeTokens.s8),
      padding: const EdgeInsets.symmetric(horizontal: ForgeTokens.s12),
      height: ForgeTokens.workoutTouchTarget,
      decoration: BoxDecoration(
        color: set.isPr
            ? scheme.prGold.withValues(alpha: 0.12)
            : set.completed
                ? scheme.success.withValues(alpha: 0.10)
                : scheme.surfaceContainer,
        borderRadius: BorderRadius.circular(ForgeTokens.radiusButton),
        border: Border.all(
          color: set.isPr
              ? scheme.prGold
              : isActive
                  ? scheme.primary
                  : scheme.outline,
          width: isActive || set.isPr ? 2 : 1,
        ),
      ),
      child: Row(
        children: [
          SizedBox(width: 24, child: Text('${set.setNumber}', style: valueStyle)),
          Expanded(
            child: _Stepper(
              value: '${_trim(set.weightKg)} kg',
              enabled: !set.completed,
              onMinus: () => onWeight(-2.5),
              onPlus: () => onWeight(2.5),
            ),
          ),
          Expanded(
            child: _Stepper(
              value: '${set.reps}',
              enabled: !set.completed,
              onMinus: () => onReps(-1),
              onPlus: () => onReps(1),
            ),
          ),
          IconButton.filled(
            onPressed: set.completed ? null : onComplete,
            icon: Icon(set.isPr ? Icons.emoji_events_rounded : Icons.check_rounded),
            style: IconButton.styleFrom(
              backgroundColor: set.completed
                  ? (set.isPr ? scheme.prGold : scheme.success)
                  : scheme.primary,
              minimumSize: const Size(ForgeTokens.minTouchTarget, ForgeTokens.minTouchTarget),
            ),
          ),
        ],
      ),
    );
  }

  static String _trim(double v) =>
      v % 1 == 0 ? v.toStringAsFixed(0) : v.toStringAsFixed(1);
}

class _Stepper extends StatelessWidget {
  const _Stepper({
    required this.value,
    required this.enabled,
    required this.onMinus,
    required this.onPlus,
  });

  final String value;
  final bool enabled;
  final VoidCallback onMinus;
  final VoidCallback onPlus;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        IconButton(onPressed: enabled ? onMinus : null, icon: const Icon(Icons.remove, size: 20)),
        Text(value,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontFeatures: const [FontFeature.tabularFigures()],
                )),
        IconButton(onPressed: enabled ? onPlus : null, icon: const Icon(Icons.add, size: 20)),
      ],
    );
  }
}

/// Pill del timer de descanso: countdown grande + −30s / saltar / +30s.
/// En la app completa es un overlay persistente sobre TODAS las pantallas.
class _RestTimerPill extends StatelessWidget {
  const _RestTimerPill({required this.state, required this.vm});

  final WorkoutState state;
  final WorkoutViewModel vm;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final remaining = state.timer.remaining();
    final text =
        '${remaining.inMinutes}:${(remaining.inSeconds % 60).toString().padLeft(2, '0')}';

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: ForgeTokens.s16, vertical: ForgeTokens.s8),
      decoration: BoxDecoration(
        color: scheme.primary.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: scheme.primary),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          TextButton(
              onPressed: () => vm.adjustTimer(const Duration(seconds: -30)),
              child: const Text('−30s')),
          Text('DESCANSO  $text',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    color: scheme.primary,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
              // El lector de pantalla anuncia el estado sin spamear cada segundo.
              semanticsLabel: 'Descanso, quedan $text'),
          TextButton(onPressed: vm.skipTimer, child: const Text('Saltar')),
          TextButton(
              onPressed: () => vm.adjustTimer(const Duration(seconds: 30)),
              child: const Text('+30s')),
        ],
      ),
    );
  }
}
