# 06 · Design System — "Forge"

Sistema de diseño basado en **Material Design 3** con lenguaje visual inspirado en Apple Fitness (celebración, anillos), Linear (precisión, densidad) y Notion (calma, jerarquía tipográfica).

## 1. Fundamentos

### 1.1 Color

Paleta con **color dinámico M3** (seed color) + roles semánticos fijos para datos.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `primary` | `#4F46E5` (índigo 600) | `#818CF8` (índigo 400) | CTAs, fila activa, timer |
| `on-primary` | `#FFFFFF` | `#1E1B4B` | Texto sobre primary |
| `surface` | `#FAFAFB` | `#0B0B0F` | Fondo app |
| `surface-container` | `#FFFFFF` | `#16161D` | Tarjetas |
| `surface-container-high` | `#F4F4F6` | `#1F1F28` | Sheets, inputs |
| `outline` | `#E4E4EA` | `#2A2A35` | Bordes hairline |
| `on-surface` | `#17171C` | `#F4F4F6` | Texto principal |
| `on-surface-variant` | `#6E6E7A` | `#9A9AA6` | Texto secundario |
| `success` | `#059669` | `#34D399` | Serie completada, racha |
| `warning` | `#D97706` | `#FBBF24` | Deload, plateau |
| `danger` | `#DC2626` | `#F87171` | Fallo, borrar |
| `accent-pr` | `#CA8A04` / dorado | `#FACC15` | PRs y logros exclusivamente |

Reglas: el dorado **solo** para récords (mantiene su valor emocional). Gráficos usan una escala categórica accesible (índigo, teal, ámbar, rosa, cian) con diferenciación no solo por color (formas/etiquetas).

### 1.2 Tipografía

| Rol | Fuente | Tamaño/peso | Uso |
|---|---|---|---|
| Display | **Inter Tight** | 32/700, tracking -1% | Números héroe (peso, timer) |
| Headline | Inter Tight | 24/700 | Títulos de pantalla |
| Title | Inter | 17/600 | Tarjetas, ejercicios |
| Body | Inter | 15/400, line-height 1.5 | Texto general |
| Label | Inter | 12/600, uppercase, tracking +6% | Etiquetas de métricas |
| Numeric | **Inter tabular-nums** | — | TODOS los datos numéricos (pesos, reps, timer) — evita el "baile" de dígitos |

### 1.3 Espaciado y forma

- Escala de 4: `4, 8, 12, 16, 20, 24, 32, 40, 48`.
- Radios: tarjetas `20`, botones `14`, chips `full`, sheets `28` superior.
- Elevación: preferir **bordes hairline + tonal surfaces** sobre sombras (sombra solo en elementos flotantes: FAB, timer pill).
- Grid: márgenes de pantalla `16` (móvil) / `24` (tablet) / contenedor `1200px` centrado (web).

### 1.4 Iconografía

- Set único: **Material Symbols Rounded**, peso 500, relleno en estado activo.
- Tamaños: 20 (inline), 24 (nav/acciones), 28 (entrenamiento activo).

## 2. Motion

| Patrón | Spec | Uso |
|---|---|---|
| Transición estándar | 250ms `easeOutCubic` | Navegación, sheets |
| Micro-feedback | 120ms scale 0.97 | Tap en botones |
| Celebración PR | 800ms confeti + haptic `heavy` | Solo PRs y logros |
| Contador numérico | 400ms count-up | Resumen post-entreno |
| Timer | Progreso circular continuo, sin saltos | Descanso |
| `prefers-reduced-motion` | Desactiva confeti/count-up, mantiene fades 150ms | Accesibilidad |

## 3. Componentes clave

### `SetRow` (el componente más importante de la app)
- Altura 56dp. Columnas: nº serie · peso · reps · check.
- Estados: `pending` (valores fantasma de la sesión anterior), `active` (borde primary, steppers visibles), `done` (fondo success-container, check), `pr` (borde dorado + 🏆).
- Tap en check = completar con valores precargados (1 toque). Long-press = editar fino (RPE/RIR/tempo/notas en bottom-sheet).

### `RestTimerPill`
- Flotante, persistente sobre cualquier pantalla durante sesión activa.
- Muestra countdown + progreso circular; acciones `−30s / saltar / +30s`.
- Al llegar a 0: haptic + sonido + notificación local (si app en background).

### `MetricCard`
- Tarjeta 1×1 o 2×1 del dashboard: etiqueta (Label), valor héroe (Display, tabular), delta con flecha y color semántico, sparkline opcional.

### `ExerciseCard` / `RoutineCard` / `StreakFlame` / `MacroRing` / `LevelBar` / `PhotoCompareSlider` / `AIProposalCard` (diff de rutina con Aplicar/Deshacer) — especificados en el prototipo.

### Botones
- `PrimaryButton`: 56dp alto (64dp en workout), radio 14, Display 17/600.
- Targets mínimos 48×48dp; en pantalla de entrenamiento 56×56dp.

## 4. Tema oscuro

- Oscuro **verdadero neutro** (`#0B0B0F`), no gris azulado → mejor en OLED y en gimnasios oscuros.
- El modo oscuro es el primario de diseño (70% del uso es en gym); el claro se deriva.
- Superficies tonales: elevación = aclarado sutil (`#16161D → #1F1F28`), nunca sombras negras.

## 5. Accesibilidad (checklist por componente)

- [ ] Contraste AA (texto) / AAA (datos numéricos críticos).
- [ ] Focus visible en web (anillo 2px primary, offset 2px).
- [ ] Labels semánticos para screen readers; timer como live region cortés.
- [ ] Todo gesto (swipe para completar) tiene equivalente por botón.
- [ ] Probado con texto al 200% y modo de alto contraste.

## 6. Tokens (fuente de la verdad)

Los tokens viven en `frontend/lib/app/theme/tokens.dart` (Flutter) y como variables CSS en `design/prototype.html`. Cualquier cambio de marca = cambiar el seed y regenerar el esquema M3.
