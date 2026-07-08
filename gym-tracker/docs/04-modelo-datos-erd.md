# 04 · Modelo de datos (ERD) y diseño de base de datos

> El esquema ejecutable y completo vive en [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma). Este documento explica el diseño.

## 1. ERD (entidades principales)

```mermaid
erDiagram
    USER ||--|| USER_PROFILE : tiene
    USER ||--o{ ROUTINE : crea
    USER ||--o{ WORKOUT_SESSION : realiza
    USER ||--o{ BODY_METRIC : registra
    USER ||--o{ PROGRESS_PHOTO : sube
    USER ||--o{ MEAL_LOG : registra
    USER ||--o{ GOAL : define
    USER ||--o{ PERSONAL_RECORD : consigue
    USER ||--o{ USER_ACHIEVEMENT : desbloquea
    USER ||--|| GAMIFICATION_STATE : tiene
    USER ||--o{ AI_CONVERSATION : mantiene
    USER ||--o{ HEALTH_SYNC_ACCOUNT : conecta

    ROUTINE ||--o{ ROUTINE_EXERCISE : contiene
    ROUTINE_EXERCISE }o--|| EXERCISE : referencia
    ROUTINE_EXERCISE ||--o{ SET_TEMPLATE : define

    EXERCISE }o--o{ MUSCLE : trabaja
    EXERCISE }o--|| EQUIPMENT : requiere
    EXERCISE ||--o{ EXERCISE_MEDIA : tiene

    WORKOUT_SESSION }o--o| ROUTINE : "basada en"
    WORKOUT_SESSION ||--o{ SESSION_EXERCISE : contiene
    SESSION_EXERCISE }o--|| EXERCISE : referencia
    SESSION_EXERCISE ||--o{ SET_LOG : registra
    SET_LOG ||--o| PERSONAL_RECORD : genera

    MEAL_LOG }o--|| FOOD_ITEM : contiene
    AI_CONVERSATION ||--o{ AI_MESSAGE : contiene
    ACHIEVEMENT ||--o{ USER_ACHIEVEMENT : instancia
```

## 2. Decisiones de diseño

### 2.1 Plantilla vs. registro (separación núcleo)
- **`Routine` → `RoutineExercise` → `SetTemplate`**: lo *planificado* (plantilla reutilizable).
- **`WorkoutSession` → `SessionExercise` → `SetLog`**: lo *ejecutado* (histórico inmutable).
- Una sesión copia la plantilla al empezar (snapshot) → editar la rutina después **no** reescribe el historial.

### 2.2 Superseries, dropsets, giant sets y circuitos
`RoutineExercise.groupId` (UUID) + `groupType` (`SUPERSET | DROPSET | GIANT_SET | CIRCUIT`): los ejercicios que comparten `groupId` se ejecutan encadenados. `orderInGroup` define la secuencia. Un dropset se modela como `SetTemplate` consecutivos con `isDropSet=true` (mismo ejercicio, peso descendente).

### 2.3 Datos por serie
`SetLog`: `weightKg (decimal 6,2)`, `reps`, `rpe (decimal 3,1)`, `rir`, `tempo (varchar "3-1-1-0")`, `restSeconds`, `durationSeconds`, `velocityMs`, `setType (NORMAL|WARMUP|DROP|FAILURE|AMRAP)`, `isPersonalRecord`, `notes`. Pesos siempre en **kg** en BD; la conversión a lb es de presentación.

### 2.4 PRs automáticos
`PersonalRecord` con `kind (WEIGHT | REPS | VOLUME | E1RM | DURATION)` por ejercicio. El worker calcula e1RM (Epley: `w·(1+r/30)`) al cerrar sesión y compara contra el mejor histórico (consulta indexada `(userId, exerciseId, kind)`).

### 2.5 Offline-first
- Todas las tablas de usuario llevan: `id UUIDv7` (generado en cliente), `createdAt`, `updatedAt`, `deletedAt` (soft delete para sync), `syncVersion int`.
- Índice `(userId, updatedAt)` en cada tabla → el `pull` delta es un range scan barato.

### 2.6 Estadísticas pre-agregadas
`UserStatsDaily (userId, date, totalVolumeKg, totalSets, totalReps, workoutSeconds, caloriesEstimated, sessionsCount)` — escrita por worker al cerrar sesión. El dashboard y los gráficos leen de aquí; **nunca** se agrega `set_logs` en caliente.

### 2.7 Biblioteca de ejercicios (1000+)
- `Exercise` es **global y versionada** (seed + curación), con override por usuario (`isCustom`, `ownerId nullable`).
- Búsqueda: columna `tsvector` generada (nombre + músculos + equipamiento) con índice GIN; filtros por FK indexadas.
- Media en S3 vía `ExerciseMedia (kind: GIF|VIDEO|THUMB, url, locale)`.

### 2.8 Nutrición
`FoodItem` global (fuente Open Food Facts, clave `barcode` única) + `MealLog (userId, date, mealType, foodItemId, grams, kcal, proteinG, carbsG, fatG)` con macros **denormalizadas** al momento del registro (si el alimento cambia después, el histórico no se altera). `WaterLog` aparte (alta frecuencia, payload mínimo).

### 2.9 Gamificación
- `GamificationState (userId, level, xp, currentStreak, longestStreak, lastWorkoutDate)`.
- `Achievement` (catálogo) + `UserAchievement` (desbloqueo, fecha, progreso).
- XP es **derivado y auditable**: tabla `XpEvent (source, amount, refId)` → el nivel se recalcula, nunca se edita a mano.

## 3. Índices críticos

```sql
-- Historial de un ejercicio (pantalla "última vez"):
CREATE INDEX idx_setlog_user_exercise ON set_logs (user_id, exercise_id, performed_at DESC);
-- Sync delta:
CREATE INDEX idx_*_sync ON <tabla> (user_id, updated_at);
-- Búsqueda de ejercicios:
CREATE INDEX idx_exercise_search ON exercises USING GIN (search_vector);
-- Calendario:
CREATE INDEX idx_session_user_date ON workout_sessions (user_id, started_at DESC);
-- Leaderboard/estadísticas:
CREATE UNIQUE INDEX idx_stats_daily ON user_stats_daily (user_id, date);
```

## 4. Volumetría estimada (100k usuarios activos)

| Tabla | Filas/usuario/año | Total/año | Estrategia |
|---|---|---|---|
| set_logs | ~7.500 (150 sesiones × 25 series × 2) | 750M | Particionado mensual por rango de `performed_at` |
| workout_sessions | ~150 | 15M | Normal |
| meal_logs | ~2.000 | 200M | Particionado anual |
| body_metrics | ~100 | 10M | Normal |
| user_stats_daily | 365 | 36M | Normal, es la tabla caliente de lectura |
