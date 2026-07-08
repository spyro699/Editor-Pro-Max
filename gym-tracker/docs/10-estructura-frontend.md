# 10 · Estructura del frontend (Flutter)

Arquitectura **MVVM con Riverpod** + capas de Clean Architecture por feature. Offline-first con Drift (SQLite).

## Árbol de directorios

```
frontend/
├── pubspec.yaml
├── lib/
│   ├── main.dart                     # Bootstrap: DI, tema, router, sync
│   ├── app/
│   │   ├── theme/
│   │   │   ├── tokens.dart           # Design tokens (colores, tipografía, espaciado)
│   │   │   └── app_theme.dart        # ThemeData M3 claro/oscuro desde tokens
│   │   └── router/app_router.dart    # go_router: StatefulShellRoute (5 tabs) + deep links
│   ├── core/
│   │   ├── network/api_client.dart   # Dio + auth interceptor + retry
│   │   ├── storage/app_database.dart # Drift: tablas espejo del dominio + outbox
│   │   └── sync/sync_engine.dart     # Cola de mutaciones, push/pull, resolución LWW
│   └── features/<feature>/
│       ├── data/                     # Repositorio: Drift (local) + API (remoto)
│       ├── domain/                   # Modelos y lógica pura (PRs, e1RM, timer)
│       ├── application/              # ViewModels (Notifier de Riverpod)
│       └── presentation/             # Screens + widgets
│           (features: dashboard, workout, routines, exercises, progress,
│            nutrition, ai_trainer, goals, calendar, gamification, profile)
└── test/                             # unit + widget + golden tests
```

## Patrón MVVM con Riverpod

```
View (ConsumerWidget) ──watch──▶ ViewModel (Notifier<State>) ──▶ UseCase/Repository
        ▲                                                            │
        └────────────── estado inmutable (freezed) ◀─────────────────┘
```

- **State** inmutable con `freezed` (`WorkoutState { session, activeSetIndex, restTimer, … }`).
- **Repositorios devuelven `Stream`s de Drift** → la UI es reactiva a cambios locales *y* a los que llegan por sync (single source of truth = SQLite).
- La red nunca bloquea la UI: escribir = local + outbox; el `SyncEngine` empuja en background.

## Rendimiento (rutinas largas, requisito UX)

- `ListView.builder` + `itemExtent` fijo en listas de series → layout O(1).
- Biblioteca de ejercicios: búsqueda con `debounce` 200ms sobre índice FTS5 de SQLite (sin red).
- GIFs con `cached_network_image` + precache de los ejercicios de la rutina del día.
- `RestTimerPill` como overlay del Shell (no reconstruye pantallas al hacer tick: `ValueListenable` aislado).
- Golden tests de jank: la pantalla de workout debe mantener 60fps con 40 ejercicios (perfilado en CI con `flutter drive --profile`).

## Paquetes principales

| Paquete | Uso |
|---|---|
| `flutter_riverpod` + `riverpod_generator` | Estado / MVVM |
| `go_router` | Navegación declarativa + deep links |
| `drift` | SQLite tipado, streams reactivos |
| `dio` | HTTP con interceptores |
| `freezed` / `json_serializable` | Modelos inmutables |
| `fl_chart` | Gráficos de progreso |
| `mobile_scanner` | Escáner de código de barras |
| `health` | Apple Health / Google Fit (Garmin/Fitbit/Samsung vía backend) |
| `firebase_messaging`, `firebase_analytics` | Push + analítica |
| `flutter_local_notifications` | Timer de descanso en background |
| `confetti` + `haptic_feedback` | Celebración de PRs |

## Sesión de entrenamiento: máquina de estados

```
idle ──start(routine?)──▶ active ⇄ resting(timer)
active ──finish──▶ summary ──▶ idle
active ──app killed──▶ (restaurada desde SQLite al reabrir)
```

El timer usa `timestamp objetivo` persistido (no un contador en memoria) → sobrevive a kills del SO y sincroniza entre dispositivos vía WS.
