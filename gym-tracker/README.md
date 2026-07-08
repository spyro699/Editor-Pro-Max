# 🏋️ IronFlow — Gym Tracker Premium

Aplicación móvil (Flutter) y web de entrenamiento de gimnasio y seguimiento personal, con IA integrada como entrenador personal, diseñada para competir con Hevy, Strong y Apple Fitness.

> **Estado**: Blueprint completo + código base de producción (backend NestJS + frontend Flutter).

## 📦 Estructura del monorepo

```
gym-tracker/
├── docs/                  # Documentación completa del proyecto
│   ├── 01-investigacion-ux.md
│   ├── 02-benchmark-competencia.md
│   ├── 03-arquitectura-sistema.md
│   ├── 04-modelo-datos-erd.md
│   ├── 05-wireframes.md
│   ├── 06-design-system.md
│   ├── 07-flujo-navegacion.md
│   ├── 08-api-rest.md
│   ├── 09-estructura-backend.md
│   ├── 10-estructura-frontend.md
│   ├── 11-plan-sprints.md
│   ├── 12-estrategia-pruebas.md
│   ├── 13-estrategia-despliegue.md
│   ├── 14-monetizacion.md
│   ├── 15-roadmap-12-meses.md
│   └── 16-retencion-engagement.md
├── design/
│   └── prototype.html     # Prototipo UI de alta fidelidad (abrir en navegador)
├── api/
│   └── openapi.yaml       # Especificación OpenAPI 3.1 de la API REST
├── graphql/
│   └── schema.graphql     # Esquema GraphQL
├── backend/               # API NestJS + Prisma + PostgreSQL + Redis
└── frontend/              # App Flutter (iOS, Android, Web) — MVVM + Riverpod
```

## 🚀 Inicio rápido

### Backend

```bash
cd backend
cp .env.example .env
docker compose up -d          # PostgreSQL + Redis
npm install
npx prisma migrate dev        # Crea el esquema de BD
npm run start:dev             # API en http://localhost:3000
```

### Frontend

```bash
cd frontend
flutter pub get
flutter run                   # o: flutter run -d chrome
```

### Prototipo de diseño

Abrir `design/prototype.html` en cualquier navegador (sin dependencias).

## 🧱 Stack técnico

| Capa | Tecnología |
|---|---|
| Frontend | Flutter 3 (iOS / Android / Web), Material Design 3, Riverpod (MVVM) |
| Offline | Drift (SQLite) + cola de sincronización |
| Backend | NestJS 10 (Clean Architecture), REST + GraphQL |
| Base de datos | PostgreSQL 16 + Prisma ORM |
| Caché | Redis 7 |
| Almacenamiento | S3 (fotos de progreso, media de ejercicios) |
| Auth | OAuth 2.0 (Google/Apple) + JWT con refresh rotation |
| Tiempo real | WebSockets (Socket.IO) |
| IA | Claude API (Anthropic) — entrenador personal |
| Analítica | Firebase Analytics |
| Push | Firebase Cloud Messaging |
| Infra | Docker, GitHub Actions CI/CD, Kubernetes |

## 📖 Documentación

Empieza por [docs/03-arquitectura-sistema.md](docs/03-arquitectura-sistema.md) para la visión técnica, o [docs/01-investigacion-ux.md](docs/01-investigacion-ux.md) para la visión de producto.
