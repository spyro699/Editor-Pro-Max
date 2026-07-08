# 07 · Flujo de navegación

## 1. Estructura de navegación

**Bottom navigation de 5 destinos** (móvil) / rail lateral (tablet-web):

| Tab | Icono | Contenido |
|---|---|---|
| Inicio | ⌂ | Dashboard |
| Rutinas | ▤ | Lista, editor, plantillas |
| **Entrenar** | ＋ (FAB central) | Inicia sesión (rutina de hoy o vacía) |
| Progreso | ▁▂▅ | Gráficos, fotos, medidas, estadísticas |
| Más | ☰ | Nutrición, calendario, logros, IA, perfil |

El **AI Trainer** también es accesible por FAB contextual ✦ en Dashboard, editor de rutinas y entrenamiento activo.

## 2. Grafo de navegación

```mermaid
flowchart LR
    SPLASH[Splash] -->|sin sesión| ONB[Onboarding 5 pasos]
    SPLASH -->|con sesión| DASH
    ONB --> AIGEN[Rutina IA generada] --> DASH[Dashboard]

    subgraph Tabs
      DASH
      RUT[Rutinas]
      PROG[Progreso]
      MAS[Más]
    end

    DASH -->|Empezar| WK[🏋 Entrenamiento activo]
    DASH --> NOTIF[Notificaciones]
    DASH --> GOAL[Objetivos]

    RUT --> RDET[Editor de rutina]
    RDET --> EXLIB[Biblioteca ejercicios]
    EXLIB --> EXDET[Detalle ejercicio]
    RUT -->|importar/plantillas| TPL[Plantillas]

    WK --> EXSWAP[Swap ejercicio ✦IA]
    WK --> SUM[Resumen post-entreno] --> DASH
    WK -.timer pill persiste en toda la app.- DASH

    PROG --> PHOTOS[Fotos de progreso] --> COMPARE[Comparador]
    PROG --> STATS[Estadísticas]
    PROG --> METRICS[Medidas corporales]

    MAS --> NUT[Nutrición] --> SCAN[Escáner barcode]
    MAS --> CAL[Calendario]
    MAS --> ACH[Logros y desafíos]
    MAS --> AI[✦ Coach IA]
    MAS --> PROF[Perfil y ajustes] --> SYNCS[Integraciones salud]
```

## 3. Reglas de navegación

1. **La sesión activa es un estado global, no una pantalla**: el usuario puede navegar a cualquier tab durante el entrenamiento; el `RestTimerPill` y una barra "Entrenamiento en curso · 23:14 · Volver" persisten arriba/abajo. Cerrar la app no pierde la sesión (persistida en SQLite).
2. **Deep links**: `ironflow://workout/start?routineId=…`, `ironflow://exercise/{id}`, `ironflow://ai?prompt=…` (usado por notificaciones y widgets).
3. **Back predictivo** (Android 14+) y gestos iOS soportados; los bottom-sheets se descartan con swipe.
4. **Estado preservado por tab** (cada tab mantiene su stack — patrón `StatefulShellRoute` de go_router).
5. **Onboarding saltable** pero la generación de rutina IA se ofrece de nuevo desde Rutinas vacías (empty state accionable).

## 4. Flujos críticos (pasos y toques)

### Registrar una serie (objetivo: 1-2 toques)
`Entrenamiento activo → [✔ Completar serie]` → autoavance + timer. Ajustar peso: `[+2,5]` × n. **Total: 1 toque** (sin cambios) o 2-3 (con ajuste).

### Empezar el entreno del día (2 toques desde frío)
`Abrir app → Dashboard → [Empezar]`.

### "Tengo solo 40 minutos" (3 toques)
`Workout → ✦ → chip "Tengo poco tiempo" → [Aplicar]` — la IA recorta accesorios, mantiene compuestos, ajusta descansos y muestra el diff.

### Escanear comida (3 toques)
`Más → Nutrición → [▦ Escanear]` → detecta → `[Añadir]`.
