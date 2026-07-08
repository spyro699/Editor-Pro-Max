# 09 · Estructura del backend (NestJS)

## Árbol de directorios

```
backend/
├── prisma/
│   ├── schema.prisma            # Fuente de la verdad del modelo de datos
│   └── seed.ts                  # Seed: 1000+ ejercicios, logros, alimentos base
├── src/
│   ├── main.ts                  # Bootstrap: pipes, Swagger, CORS, Helmet
│   ├── app.module.ts
│   ├── config/                  # Config tipada por entorno (Joi-validada)
│   ├── common/                  # Guards, interceptors, filtros, decoradores
│   │   ├── guards/jwt-auth.guard.ts
│   │   ├── interceptors/envelope.interceptor.ts   # { data, meta }
│   │   ├── filters/problem-details.filter.ts      # RFC 9457
│   │   └── prisma/prisma.service.ts
│   └── modules/                 # Un módulo = un bounded context
│       ├── auth/                # OAuth + JWT + refresh rotation
│       ├── users/               # Perfil, preferencias, RGPD export/delete
│       ├── exercises/           # Biblioteca + búsqueda full-text + custom
│       ├── routines/            # CRUD, duplicar, compartir, import/export, plantillas
│       ├── workouts/            # Sesiones, set logs, PRs, resumen
│       ├── progress/            # Métricas corporales, fotos, estadísticas
│       ├── nutrition/           # Alimentos, barcode, comidas, agua
│       ├── ai-trainer/          # Generación/adaptación de rutinas, chat, insights
│       ├── goals/
│       ├── gamification/        # XP, niveles, logros, rachas, desafíos
│       ├── sync/                # Motor offline push/pull
│       ├── notifications/       # FCM, preferencias, scheduler de recordatorios
│       └── integrations/        # Apple Health, Google Fit, Garmin, Fitbit, Samsung
├── test/                        # e2e (supertest + testcontainers)
├── Dockerfile
└── docker-compose.yml           # PostgreSQL + Redis para desarrollo
```

## Capas por módulo (Clean Architecture)

Ver [03-arquitectura-sistema.md §3](03-arquitectura-sistema.md). Convenciones:

- **Casos de uso** con una única función `execute(input): Promise<Output>` — un caso de uso por acción de usuario.
- **Puertos** (interfaces de repositorio) en `application/ports`; Prisma solo aparece en `infrastructure/`.
- **DTOs** validados con `class-validator` en `presentation/dto`; nunca se exponen entidades Prisma directamente.
- **Eventos de dominio** (`SetLogged`, `SessionFinished`, `PrAchieved`) publicados en BullMQ; gamificación, estadísticas y notificaciones son *consumidores* — los módulos no se llaman entre sí en línea.

## Trabajo asíncrono (BullMQ)

| Cola | Trigger | Trabajo |
|---|---|---|
| `stats` | `SessionFinished` | Recalcular `user_stats_daily`, volumen semanal, racha |
| `records` | `SetLogged` | Verificar/crear PR (e1RM, peso, reps, volumen) |
| `gamification` | eventos varios | Otorgar XP, evaluar logros y desafíos |
| `ai-insights` | cron nocturno | Detección de estancamiento/deload por usuario activo |
| `notifications` | cron + eventos | Recordatorios (entrenar, agua, peso), push FCM |
| `media` | subida de foto | Miniaturas, EXIF strip, moderación |

## Scripts

```bash
npm run start:dev      # watch mode
npm run test           # unit (jest)
npm run test:e2e       # e2e con testcontainers
npm run lint           # eslint + prettier
npx prisma studio      # explorador de BD
npx prisma migrate dev # migraciones
npm run seed           # poblar ejercicios/logros
```
