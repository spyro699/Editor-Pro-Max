/// Temporizador de descanso basado en TIMESTAMP OBJETIVO, no en ticks:
/// sobrevive a kills del SO (se persiste `endsAt`), no acumula deriva
/// y se sincroniza entre dispositivos vía WebSocket con el mismo estado.
class RestTimer {
  const RestTimer._({this.endsAt, this.pausedRemaining});

  /// Momento en que termina el descanso (null = sin timer activo o pausado).
  final DateTime? endsAt;

  /// Restante congelado mientras está en pausa.
  final Duration? pausedRemaining;

  static const idle = RestTimer._();

  bool get isRunning => endsAt != null;
  bool get isPaused => pausedRemaining != null;

  Duration remaining([DateTime? now]) {
    if (pausedRemaining != null) return pausedRemaining!;
    if (endsAt == null) return Duration.zero;
    final d = endsAt!.difference(now ?? DateTime.now());
    return d.isNegative ? Duration.zero : d;
  }

  bool isFinished([DateTime? now]) => isRunning && remaining(now) == Duration.zero;

  RestTimer start(Duration duration, [DateTime? now]) =>
      RestTimer._(endsAt: (now ?? DateTime.now()).add(duration));

  /// Ajuste de ±30s desde la pill. Nunca deja el timer en negativo.
  RestTimer adjust(Duration delta, [DateTime? now]) {
    if (!isRunning && !isPaused) return this;
    if (isPaused) {
      final next = pausedRemaining! + delta;
      return RestTimer._(pausedRemaining: next.isNegative ? Duration.zero : next);
    }
    final next = endsAt!.add(delta);
    final current = now ?? DateTime.now();
    return RestTimer._(endsAt: next.isBefore(current) ? current : next);
  }

  RestTimer pause([DateTime? now]) =>
      isRunning ? RestTimer._(pausedRemaining: remaining(now)) : this;

  RestTimer resume([DateTime? now]) => isPaused
      ? RestTimer._(endsAt: (now ?? DateTime.now()).add(pausedRemaining!))
      : this;

  RestTimer skip() => idle;

  /// Serialización para persistencia (restauración tras kill de la app).
  Map<String, dynamic> toJson() => {
        'endsAt': endsAt?.toIso8601String(),
        'pausedRemaining': pausedRemaining?.inMilliseconds,
      };

  factory RestTimer.fromJson(Map<String, dynamic> json) => RestTimer._(
        endsAt: json['endsAt'] != null ? DateTime.parse(json['endsAt'] as String) : null,
        pausedRemaining: json['pausedRemaining'] != null
            ? Duration(milliseconds: json['pausedRemaining'] as int)
            : null,
      );
}
