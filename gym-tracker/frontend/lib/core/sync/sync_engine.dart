import 'dart:async';
import 'dart:convert';
import 'package:dio/dio.dart';

/// Motor de sincronización offline-first (cliente).
/// Espejo del contrato del servidor (backend/src/modules/sync).
///
/// Escritura local → tabla `outbox` (Drift) → push por lotes cuando hay red.
/// Lectura remota → pull delta por cursor → upsert en tablas locales.
/// Idempotente extremo a extremo: reintentar nunca duplica datos.
class SyncEngine {
  SyncEngine({required this.api, required this.store});

  final Dio api;
  final SyncStore store;

  bool _syncing = false;

  /// Sincronización completa. Segura de llamar en cualquier momento
  /// (arranque, recuperar conexión, tras finalizar sesión, pull-to-refresh).
  Future<SyncResult> synchronize() async {
    if (_syncing) return SyncResult.alreadyRunning;
    _syncing = true;
    try {
      await _push();
      await _pull();
      return SyncResult.ok;
    } on DioException {
      // Sin red o servidor caído: no pasa nada, el outbox espera.
      return SyncResult.offline;
    } finally {
      _syncing = false;
    }
  }

  Future<void> _push() async {
    // Lotes de 200 en orden de creación: respeta dependencias
    // (una rutina se crea antes que sus ejercicios).
    while (true) {
      final batch = await store.pendingMutations(limit: 200);
      if (batch.isEmpty) return;

      final response = await api.post(
        '/sync/push',
        data: {'mutations': batch.map((m) => m.toJson()).toList()},
        options: Options(headers: {'Idempotency-Key': batch.first.mutationId}),
      );

      final results = (response.data['data'] as List).cast<Map<String, dynamic>>();
      for (final r in results) {
        final status = r['status'] as String;
        // applied / duplicate / conflict_resolved: el servidor ya está
        // consistente → la mutación sale del outbox. rejected se conserva
        // marcada para diagnóstico (no bloquea el resto).
        if (status == 'rejected') {
          await store.markRejected(r['mutationId'] as String, r['reason'] as String?);
        } else {
          await store.removeMutation(r['mutationId'] as String);
        }
      }
    }
  }

  Future<void> _pull() async {
    var cursor = await store.lastPullCursor();
    while (true) {
      final response = await api.get('/sync/pull',
          queryParameters: {if (cursor != null) 'cursor': cursor});
      final body = response.data as Map<String, dynamic>;
      final changes = (body['data'] as Map<String, dynamic>);
      if (changes.isEmpty) break;

      for (final entry in changes.entries) {
        await store.upsertRemoteRows(entry.key, (entry.value as List).cast());
      }
      final next = body['nextCursor'] as String;
      if (next == cursor) break;
      cursor = next;
      await store.saveLastPullCursor(cursor);
    }
  }
}

enum SyncResult { ok, offline, alreadyRunning }

/// Mutación pendiente en el outbox local.
class OutboxMutation {
  const OutboxMutation({
    required this.mutationId,
    required this.entity,
    required this.op,
    required this.payload,
    required this.clientTs,
  });

  final String mutationId;
  final String entity; // routine | set_log | body_metric | ...
  final String op; // create | update | delete
  final Map<String, dynamic> payload;
  final DateTime clientTs;

  Map<String, dynamic> toJson() => {
        'mutationId': mutationId,
        'entity': entity,
        'op': op,
        'payload': payload,
        'clientTs': clientTs.toUtc().toIso8601String(),
      };

  factory OutboxMutation.fromRow(Map<String, dynamic> row) => OutboxMutation(
        mutationId: row['mutation_id'] as String,
        entity: row['entity'] as String,
        op: row['op'] as String,
        payload: jsonDecode(row['payload'] as String) as Map<String, dynamic>,
        clientTs: DateTime.parse(row['client_ts'] as String),
      );
}

/// Puerto de persistencia del sync (implementado con Drift en core/storage).
abstract interface class SyncStore {
  Future<List<OutboxMutation>> pendingMutations({required int limit});
  Future<void> removeMutation(String mutationId);
  Future<void> markRejected(String mutationId, String? reason);
  Future<String?> lastPullCursor();
  Future<void> saveLastPullCursor(String cursor);
  Future<void> upsertRemoteRows(String entity, List<dynamic> rows);
}
