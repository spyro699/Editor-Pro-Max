# 03 · Arquitectura del sistema

## 1. Visión general

Arquitectura **offline-first, event-driven y horizontalmente escalable**, diseñada para 10k usuarios concurrentes con camino claro hacia 1M+.

```mermaid
flowchart TB
    subgraph Clients["Clientes"]
        A[Flutter iOS] & B[Flutter Android] & C[Flutter Web]
    end

    subgraph Edge["Edge"]
        CDN[CloudFront CDN<br/>media ejercicios + assets]
        LB[Load Balancer / API Gateway<br/>rate limiting, TLS]
    end

    subgraph Core["Backend (NestJS · Clean Architecture)"]
        REST[REST API v1]
        GQL[GraphQL Gateway]
        WS[WebSocket Gateway<br/>live workout / timers]
        subgraph Domain["Módulos de dominio"]
            AUTH[Auth] --- USR[Users]
            RTN[Routines] --- WKT[Workouts]
            EX[Exercises] --- PRG[Progress]
            NUT[Nutrition] --- AI[AI Trainer]
            GAM[Gamification] --- SYNC[Sync Engine]
        end
    end

    subgraph Async["Procesamiento asíncrono"]
        Q[BullMQ<br/>colas Redis]
        W1[Worker: PRs y estadísticas]
        W2[Worker: notificaciones FCM]
        W3[Worker: análisis IA / plateau]
        W4[Worker: procesado de fotos]
    end

    subgraph Data["Datos"]
        PG[(PostgreSQL 16<br/>primaria + réplicas lectura)]
        RD[(Redis 7<br/>caché + sesiones + colas)]
        S3[(S3<br/>fotos, GIFs, vídeos)]
    end

    subgraph Ext["Servicios externos"]
        LLM[Claude API]
        FCM[Firebase Cloud Messaging]
        FA[Firebase Analytics]
        OFF[Open Food Facts]
        HK[Apple Health / Google Fit<br/>Garmin / Fitbit / Samsung]
    end

    Clients --> CDN & LB
    LB --> REST & GQL & WS
    Domain --> PG & RD
    Domain --> Q
    Q --> W1 & W2 & W3 & W4
    W2 --> FCM
    W3 --> LLM
    AI --> LLM
    NUT --> OFF
    W4 --> S3
    Clients -.sync nativo.-> HK
```

## 2. Decisiones de arquitectura (ADRs resumidos)

| # | Decisión | Alternativa descartada | Razón |
|---|---|---|---|
| ADR-1 | **Flutter** para móvil + web | React Native | Un solo codebase para iOS/Android/Web, rendimiento de render superior en listas largas (rutinas de 30+ ejercicios), Material 3 nativo |
| ADR-2 | **NestJS** (TypeScript) | FastAPI | Mismo lenguaje que tooling web, DI nativa, módulos = bounded contexts, ecosistema GraphQL/WS maduro |
| ADR-3 | **Prisma** sobre PostgreSQL | TypeORM | Esquema declarativo = documentación viva del ERD, migraciones seguras, type-safety end-to-end |
| ADR-4 | **Offline-first con cola de mutaciones** | Sync de estado tipo CRDT completo | Los datos de entrenamiento son *append-mostly* y particionados por usuario → LWW por campo + cola ordenada es suficiente y mucho más simple |
| ADR-5 | REST para CRUD + **GraphQL para lecturas compuestas** (dashboard, estadísticas) | Solo REST | El dashboard agrega 8 dominios; GraphQL evita 8 round-trips y over-fetching |
| ADR-6 | **BullMQ** para trabajo asíncrono | Kafka | A esta escala, Redis ya está en el stack; Kafka se introduce solo si el throughput lo exige (>50k eventos/s) |
| ADR-7 | IDs **UUIDv7** generados en cliente | Autoincrement en servidor | Permite crear entidades offline sin colisiones y mantiene orden temporal para índices |
| ADR-8 | **Claude API** para el AI Trainer | Modelo propio | Time-to-market; el valor está en el contexto (historial del usuario) y las herramientas, no en el modelo base |

## 3. Clean Architecture (backend)

Cada módulo sigue 4 capas con dependencias apuntando hacia adentro:

```
modules/workouts/
├── domain/            # Entidades, value objects, reglas de negocio puras
│   ├── workout-session.entity.ts
│   ├── set-log.entity.ts
│   └── pr-calculator.ts          # e1RM (Epley/Brzycki), detección de PR
├── application/       # Casos de uso (orquestación), puertos (interfaces)
│   ├── start-session.usecase.ts
│   ├── log-set.usecase.ts
│   └── ports/workout.repository.ts
├── infrastructure/    # Adaptadores: Prisma, Redis, colas
│   └── prisma-workout.repository.ts
└── presentation/      # Controllers REST, resolvers GraphQL, gateways WS
    ├── workouts.controller.ts
    └── workouts.gateway.ts
```

**Regla**: `domain` no importa nada de NestJS ni Prisma. Los casos de uso reciben repositorios por interfaz (puertos). Esto hace las reglas de PR/volumen/plateau testeables sin base de datos.

## 4. Motor de sincronización offline

```
Cliente (Drift/SQLite)                      Servidor
┌─────────────────────┐                    ┌──────────────────────┐
│ Tablas de dominio    │                    │ PostgreSQL           │
│ + outbox (mutaciones)│──POST /sync/push──▶│ aplica con LWW por   │
│ + last_pulled_at     │                    │ updated_at + version │
│                      │◀─GET /sync/pull────│ delta desde cursor   │
└─────────────────────┘                    └──────────────────────┘
```

1. Toda escritura local va a SQLite **y** a la tabla `outbox` con `client_id`, `entity`, `op`, `payload`, `client_ts`.
2. Con conexión, el cliente hace `push` (batch, idempotente por `mutation_id`) y luego `pull` (delta por `updated_at > cursor`, paginado).
3. Conflictos: *last-write-wins por campo* usando `client_ts` con tolerancia de reloj; los `SetLog` son inmutables tras finalizar sesión → conflictos casi inexistentes por diseño.
4. Media (fotos): se sube en background con URL prefirmada S3; el registro guarda `upload_status`.

## 5. Escalabilidad

| Capa | Estrategia |
|---|---|
| API | Stateless → réplicas horizontales tras el LB; sesiones en Redis |
| PostgreSQL | Réplicas de lectura para dashboard/estadísticas; particionado de `set_logs` por rango de fecha cuando supere ~100M filas; todos los datos particionables por `user_id` → sharding futuro trivial |
| Redis | Cluster mode; caché de: biblioteca de ejercicios (TTL 24h), dashboard agregado (TTL 5min, invalidación por evento), leaderboards (sorted sets) |
| Estadísticas | Pre-agregadas por workers a tablas `user_stats_daily/weekly` — el dashboard nunca hace agregaciones pesadas en caliente |
| Media | CDN delante de S3; GIFs de ejercicios cacheados en cliente |
| IA | Cola con prioridad, presupuesto por usuario/día, caché semántica de respuestas comunes de técnica |

## 6. Seguridad

- OAuth 2.0 (Google, Apple) + email/password con Argon2id.
- JWT de acceso (15 min) + refresh token rotativo (30 días) con detección de reuso.
- Rate limiting por IP y por usuario (Redis sliding window).
- Datos de salud cifrados en reposo (AES-256 a nivel de disco + columnas sensibles con pgcrypto).
- RGPD: exportación completa de datos y borrado en cascada (`DELETE /me` → job de purga).
- Fotos de progreso: bucket privado, solo URLs prefirmadas de corta duración.

## 7. Observabilidad

- OpenTelemetry (trazas) → Grafana Tempo; métricas Prometheus; logs estructurados (pino) → Loki.
- SLOs: p95 API < 200 ms; disponibilidad 99.9%; push de sync < 2 s p95.
- Alertas: error rate > 1%, cola BullMQ con lag > 5 min, coste IA diario > presupuesto.
