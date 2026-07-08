# 08 · API REST

> Especificación completa y ejecutable: [`api/openapi.yaml`](../api/openapi.yaml) (OpenAPI 3.1, importable en Postman/Insomnia; Swagger UI en `/docs` del backend).

## 1. Convenciones

- Base: `https://api.ironflow.app/v1` — versionado por prefijo de ruta.
- JSON `camelCase`; fechas ISO-8601 UTC; pesos en **kg** (cliente convierte).
- IDs: UUIDv7 (el cliente puede generarlos — requisito offline).
- Autenticación: `Authorization: Bearer <accessToken>` (JWT 15 min) + `POST /auth/refresh` con refresh token rotativo.
- Idempotencia: mutaciones aceptan header `Idempotency-Key` (obligatorio en `/sync/push`).
- Paginación: cursor (`?cursor=…&limit=50`) → `{ data, nextCursor }`.
- Errores (RFC 9457 Problem Details):

```json
{ "type": "https://api.ironflow.app/errors/validation", "title": "Validation failed",
  "status": 422, "detail": "reps must be >= 1", "errors": [{"field": "reps", "code": "min"}] }
```

- Rate limits: 300 req/min autenticado; IA: 20 req/día (free) / 200 (premium). Headers `X-RateLimit-*`.

## 2. Recursos principales

| Dominio | Endpoints clave |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/oauth/{google\|apple}` · `POST /auth/refresh` · `POST /auth/logout` |
| Perfil | `GET/PATCH /me` · `DELETE /me` (RGPD) · `GET /me/export` |
| Ejercicios | `GET /exercises?muscle=&equipment=&level=&type=&sort=popularity&q=` · `GET /exercises/{id}` · `POST /exercises` (custom) |
| Rutinas | `GET/POST /routines` · `GET/PATCH/DELETE /routines/{id}` · `POST /routines/{id}/duplicate` · `POST /routines/{id}/share` → código · `POST /routines/import` · `GET /routines/{id}/export` (JSON/CSV) · `GET/POST /templates` |
| Entrenamientos | `POST /workouts` (start) · `GET /workouts?from=&to=` · `GET /workouts/{id}` · `POST /workouts/{id}/sets` (log set) · `PATCH /workouts/{id}/sets/{setId}` · `POST /workouts/{id}/finish` → resumen + PRs + XP |
| PRs | `GET /records?exerciseId=` |
| Progreso | `GET/POST /metrics` (peso, grasa, medidas…) · `GET /stats/dashboard` · `GET /stats/volume?groupBy=muscle&period=week` · `GET /stats/strength?exerciseId=` |
| Fotos | `POST /photos/presign` → URL S3 · `POST /photos` · `GET /photos?from=&to=` |
| Nutrición | `GET /foods?q=` · `GET /foods/barcode/{ean}` · `GET/POST /meals?date=` · `POST /water` |
| Objetivos | `GET/POST/PATCH /goals` |
| IA | `POST /ai/conversations` · `POST /ai/conversations/{id}/messages` (SSE streaming) · `POST /ai/generate-routine` · `POST /ai/adapt-routine` · `GET /ai/insights` (plateau/deload) |
| Gamificación | `GET /gamification/state` · `GET /achievements` · `GET /challenges` |
| Calendario | `GET /calendar?month=2026-07` · `POST /calendar/plan` |
| Sync | `POST /sync/push` (batch mutaciones) · `GET /sync/pull?cursor=` |
| Integraciones | `POST /integrations/{provider}/connect` · `DELETE /integrations/{provider}` · `POST /integrations/{provider}/import` |
| Notificaciones | `GET/PATCH /notifications/preferences` · `POST /devices` (token FCM) |

## 3. Flujos de ejemplo

### Registrar una serie
```http
POST /v1/workouts/018f.../sets
Idempotency-Key: 018f2c3a-...
{ "id": "018f2c3b-...", "sessionExerciseId": "018f...", "setNumber": 3,
  "weightKg": 82.5, "reps": 8, "rpe": 8.5, "rir": 2, "setType": "NORMAL",
  "restSeconds": 150, "performedAt": "2026-07-08T18:42:11Z" }
→ 201 { "data": { ...set, "isPersonalRecord": true,
        "pr": { "kind": "E1RM", "value": 104.5, "previous": 101.2 } } }
```

### Adaptar rutina con IA
```http
POST /v1/ai/adapt-routine
{ "routineId": "018f...", "constraint": "Tengo solo 40 minutos y me duele el hombro" }
→ 200 { "data": { "proposal": { "removed": [...], "replaced": [{"from": "press-militar", "to": "elevaciones-laterales-polea", "reason": "menor estrés en la articulación glenohumeral"}], "restAdjustments": {...}, "estimatedMinutes": 38 }, "proposalId": "..." } }
POST /v1/ai/proposals/{proposalId}/apply
```

## 4. WebSockets (`/ws`, Socket.IO)

| Evento | Dirección | Payload |
|---|---|---|
| `workout:set-logged` | S→C | Set + PR (multi-dispositivo en vivo) |
| `timer:sync` | bidi | Estado del timer entre teléfono/reloj/web |
| `achievement:unlocked` | S→C | Logro + XP |
| `sync:changed` | S→C | "Hay cambios, haz pull" (evita polling) |
