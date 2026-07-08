# 12 · Estrategia de pruebas

## 1. Pirámide y objetivos de cobertura

```
        E2E (5%)        Flujos críticos completos, pre-release
      Integración (25%) API + BD real (testcontainers), sync, repos Drift
    Unitarias (70%)     Dominio puro: PRs, e1RM, XP, timer, LWW, validaciones
```

| Área | Cobertura mínima | Herramientas |
|---|---|---|
| Backend dominio (`domain/`, `application/`) | 90% | Jest |
| Backend API | 80% | Jest + Supertest + Testcontainers (PG+Redis reales) |
| Flutter dominio/ViewModels | 85% | flutter_test + mocktail |
| Flutter widgets clave | golden tests | golden_toolkit |
| E2E móvil | 12 flujos críticos | Patrol (integration_test) |
| E2E API | flujos de negocio | Supertest contra docker-compose |

## 2. Qué se prueba unitariamente (dominio puro — sin mocks de infraestructura)

- **PrCalculator**: e1RM Epley/Brzycki, empates, PRs por peso/reps/volumen, series warm-up excluidas.
- **StreakCalculator**: zonas horarias, días de descanso planificados no rompen racha, DST.
- **XpEngine**: idempotencia (mismo evento no da XP doble), niveles.
- **SyncEngine (cliente)**: orden de outbox, reintentos, resolución LWW, mutaciones idempotentes.
- **RestTimer**: basado en timestamp objetivo (no ticks), pausa/resume, restauración tras kill.
- **AI proposal differ**: aplicar/revertir diffs de rutina sin corromper la plantilla.

## 3. Integración

- Repositorios Prisma contra **PostgreSQL real en Testcontainers** (nunca SQLite "parecido").
- `POST /sync/push` con: batch duplicado (idempotencia), conflicto de edición, reloj adelantado.
- Workers BullMQ: `SessionFinished` → stats+PRs+XP consistentes (test de saga completa).
- Búsqueda de ejercicios: relevancia y filtros combinados sobre seed real.

## 4. E2E (flujos críticos, en CI nightly + pre-release)

1. Onboarding completo → rutina IA generada.
2. Empezar entreno → registrar 3 series (con PR) → finalizar → resumen correcto.
3. **Modo avión**: entrenar offline → reconectar → datos en servidor y en segundo dispositivo.
4. Crear rutina con superserie y dropset → ejecutarla.
5. Escanear alimento → macros del día actualizados.
6. "Tengo 40 minutos" en chat IA → diff aplicado → rutina modificada.
7. Compra premium (sandbox) → paywall desbloqueado → restore en reinstalación.

## 5. Pruebas no funcionales

- **Rendimiento**: `flutter drive --profile` en CI — pantalla workout p99 frame < 16ms con rutina de 40 ejercicios; k6 sobre API — 1000 RPS p95 < 200ms en `POST /sets`.
- **Seguridad**: OWASP ZAP baseline en staging semanal; test de autorización por recurso (usuario A no lee datos de B) generado para cada endpoint.
- **Accesibilidad**: `flutter_test` semantics + auditoría manual VoiceOver/TalkBack por release.
- **IA (evals)**: suite de 50 prompts dorados ("dolor de hombro", "sin material"…) evaluada contra reglas (nunca recomendar ejercicio contraindicado, respetar tiempo pedido ±10%); corre en cada cambio de prompt.

## 6. Puertas de calidad en CI

PR no mergea sin: lint ✓, unit ✓, integración ✓, cobertura no baja, build Flutter ✓, análisis estático (`dart analyze`, `eslint --max-warnings 0`) ✓. E2E nightly bloquea release, no PRs.
