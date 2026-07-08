# 02 · Benchmark de la competencia

## 1. Matriz competitiva

| Criterio | **Hevy** | **Strong** | **Jefit** | **Fitbod** | **Apple Fitness+** | **IronFlow (nosotros)** |
|---|---|---|---|---|---|---|
| Registro rápido de series | ★★★★★ | ★★★★☆ | ★★★☆☆ | ★★★★☆ | — | ★★★★★ objetivo |
| Rutinas personalizables | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★☆☆☆ | ★☆☆☆☆ | ★★★★★ (supersets, dropsets, giant sets, circuitos) |
| Generación IA de rutinas | ✗ | ✗ | Básica | ★★★★☆ (algorítmica) | ✗ | ★★★★★ (LLM conversacional + adaptativa) |
| Biblioteca de ejercicios | ~400 | ~300 | 1400+ | ~900 | — | 1000+ con video/GIF/errores comunes |
| Detección de estancamiento | ✗ | ✗ | ✗ | Parcial | ✗ | ✔ automática + deload sugerido |
| Nutrición integrada | ✗ | ✗ | ✗ | ✗ | ✗ | ✔ (macros + barcode) |
| Offline completo | ✔ | ✔ | Parcial | ✗ | ✗ | ✔ offline-first |
| Social / compartir rutinas | ★★★★☆ | ★★☆☆☆ | ★★★☆☆ | ✗ | ✗ | ✔ (fase 2) |
| Wearables / Health sync | Parcial | Apple Watch | Parcial | ✔ | Nativo | ✔ (Apple Health, Google Fit, Garmin, Fitbit, Samsung) |
| Gamificación | Ligera | ✗ | Badges | ✗ | Anillos | ✔ niveles + XP + desafíos |
| Diseño | ★★★★★ | ★★★★☆ | ★★☆☆☆ | ★★★★☆ | ★★★★★ | Referencia: Apple Fitness × Linear |
| Precio premium | 4,99 €/mes | 5,99 €/mes | 12,99 €/mes | 15,99 €/mes | 9,99 €/mes | 6,99 €/mes (anual 49,99 €) |

## 2. Análisis por competidor

### Hevy (líder en UX de registro)
- **Fortalezas**: registro rapidísimo, social feed, diseño limpio, gratis muy generoso.
- **Debilidades**: sin IA, sin nutrición, analítica premium limitada, sin detección de plateau.
- **Qué copiar**: la fila de serie (peso × reps con check), el resumen post-entreno.
- **Qué superar**: inteligencia — Hevy registra, no entrena.

### Strong (veterano iOS)
- **Fortalezas**: fiabilidad, Apple Watch excelente, plate calculator.
- **Debilidades**: diseño estancado, sin web, sin IA, social inexistente.
- **Qué copiar**: calculadora de discos, warm-up sets automáticos.

### Jefit (biblioteca gigante)
- **Fortalezas**: 1400+ ejercicios con animaciones, planes comunitarios.
- **Debilidades**: UI sobrecargada y anticuada, ads intrusivos, registro lento (4+ toques/serie).
- **Qué copiar**: profundidad de la biblioteca.
- **Qué evitar**: sobrecarga de información en pantalla de entrenamiento.

### Fitbod (pionero algorítmico)
- **Fortalezas**: generación de entrenos según recuperación muscular, muy buena para novatos.
- **Debilidades**: caro, poco control manual (frustra a avanzados), sin comunidad, offline pobre.
- **Qué superar**: su IA es una caja negra; la nuestra **explica** cada decisión y acepta lenguaje natural ("me duele el hombro").

### Apple Fitness+ (referencia de diseño)
- **Fortalezas**: diseño impecable, anillos = gamificación magistral, integración total con el ecosistema.
- **Debilidades**: no es para gimnasio con pesas; sin tracking de fuerza.
- **Qué copiar**: lenguaje visual (tarjetas, tipografía SF-like, anillos de actividad), celebraciones.

## 3. Posicionamiento

> **IronFlow = la velocidad de registro de Hevy + la inteligencia adaptativa que Fitbod prometió + el diseño de Apple Fitness, con nutrición y offline-first incluidos.**

Ejes de diferenciación:
1. **IA conversacional real** que modifica la rutina ("tengo 40 min" → recorta y prioriza compuestos).
2. **Todo-en-uno honesto**: fuerza + nutrición + medidas + fotos, sin necesitar 3 apps.
3. **Offline-first** verdadero con sync sin conflictos.
4. **Freemium generoso** (registro ilimitado gratis) → premium por inteligencia y analítica, no por funciones básicas secuestradas.

## 4. Riesgos competitivos

| Riesgo | Mitigación |
|---|---|
| Hevy añade IA | Velocidad de iteración; nuestra IA es conversacional y explicable desde el día 1 |
| Coste de inferencia LLM | Caché de rutinas generadas, modelos pequeños para tareas simples, límites en free tier |
| Base de datos de alimentos costosa | Open Food Facts (open data) + curación propia progresiva |
| Apple/Google Sherlocking | Profundidad en pesas/fuerza, multiplataforma real |
