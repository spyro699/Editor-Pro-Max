import 'package:flutter_test/flutter_test.dart';
import 'package:ironflow/features/workout/domain/rest_timer.dart';

void main() {
  final t0 = DateTime(2026, 7, 8, 18, 0, 0);

  group('RestTimer', () {
    test('start fija el timestamp objetivo', () {
      final timer = RestTimer.idle.start(const Duration(seconds: 150), t0);
      expect(timer.isRunning, true);
      expect(timer.remaining(t0), const Duration(seconds: 150));
      expect(timer.remaining(t0.add(const Duration(seconds: 60))),
          const Duration(seconds: 90));
    });

    test('no devuelve restante negativo tras expirar', () {
      final timer = RestTimer.idle.start(const Duration(seconds: 10), t0);
      expect(timer.remaining(t0.add(const Duration(seconds: 30))), Duration.zero);
      expect(timer.isFinished(t0.add(const Duration(seconds: 30))), true);
    });

    test('adjust −30s nunca deja el timer en negativo', () {
      final timer = RestTimer.idle.start(const Duration(seconds: 15), t0);
      final adjusted = timer.adjust(const Duration(seconds: -30), t0);
      expect(adjusted.remaining(t0), Duration.zero);
    });

    test('pause congela y resume continúa desde el restante', () {
      final timer = RestTimer.idle.start(const Duration(seconds: 100), t0);
      final paused = timer.pause(t0.add(const Duration(seconds: 40)));
      expect(paused.isPaused, true);
      expect(paused.remaining(), const Duration(seconds: 60));

      // 5 min después (app en background), el restante sigue congelado.
      final resumed = paused.resume(t0.add(const Duration(minutes: 5)));
      expect(resumed.remaining(t0.add(const Duration(minutes: 5))),
          const Duration(seconds: 60));
    });

    test('sobrevive a serialización (restauración tras kill del SO)', () {
      final timer = RestTimer.idle.start(const Duration(seconds: 90), t0);
      final restored = RestTimer.fromJson(timer.toJson());
      expect(restored.remaining(t0), const Duration(seconds: 90));
    });
  });
}
