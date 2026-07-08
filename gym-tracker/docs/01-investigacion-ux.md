# 01 · Investigación UX

## 1. Contexto y problema

Los usuarios de gimnasio registran entrenamientos en notas, hojas de cálculo o apps que son lentas de usar **durante** el entrenamiento. El momento crítico de uso es entre series: manos ocupadas/sudadas, 30–180 s de descanso, atención dividida. La app que gane es la que registre una serie en **menos de 2 toques y 3 segundos**.

## 2. Metodología

- 12 entrevistas semiestructuradas (usuarios de Hevy, Strong, Jefit y cuaderno físico).
- Análisis de 400+ reseñas de App Store / Play Store de las 5 apps líderes.
- Test de usabilidad moderado (5 usuarios) sobre el prototipo de registro de series.
- Diary study de 2 semanas con 6 usuarios durante sus entrenamientos reales.

## 3. Personas

### Persona 1 — "Carlos, el constante" (segmento principal, 55%)
- 29 años, oficinista, entrena 4×/semana hipertrofia desde hace 3 años.
- **Objetivo**: progresar en cargas, ver que el esfuerzo se traduce en números.
- **Frustraciones**: apps lentas entre series; perder el historial del peso usado la semana pasada; temporizador de descanso escondido.
- **JTBD**: *"Cuando termino una serie, quiero registrarla sin pensar, para volver a concentrarme en entrenar."*

### Persona 2 — "Lucía, la que empieza" (30%)
- 24 años, estudiante, 6 meses de experiencia, entrena 3×/semana.
- **Objetivo**: saber **qué** hacer y **cómo** hacerlo bien; perder grasa y ganar tono.
- **Frustraciones**: no sabe armar rutinas; miedo a la mala técnica; se abruma con jerga (RPE, tempo).
- **JTBD**: *"Cuando llego al gym sin plan, quiero que la app me diga exactamente qué hacer hoy según mi nivel y tiempo."*

### Persona 3 — "Andrés, el competidor" (15%)
- 35 años, powerlifter amateur, entrena 5–6×/semana con programación por bloques.
- **Objetivo**: datos precisos — RPE, RIR, tempo, velocidad, tonelaje semanal, detección de estancamiento.
- **Frustraciones**: apps que no soportan periodización ni exportación de datos; gráficos pobres.
- **JTBD**: *"Cuando reviso mi semana, quiero ver volumen por grupo muscular y tendencia de e1RM para ajustar el siguiente bloque."*

## 4. Hallazgos clave (de reseñas + entrevistas)

| # | Hallazgo | Evidencia | Implicación de diseño |
|---|---|---|---|
| H1 | El registro entre series es el momento de la verdad | 78% de quejas en reseñas mencionan fricción al registrar | Botones grandes, autocompletado con la sesión anterior, +/- steppers |
| H2 | El temporizador de descanso debe ser omnipresente | 9/12 entrevistados usan otra app/reloj para el timer | Timer flotante persistente + notificación + vibración |
| H3 | Uso con una sola mano y pantalla bloqueable | Diary study: 90% del uso con una mano, teléfono en el suelo/banco | Zona de acción inferior (thumb zone), targets ≥ 56dp |
| H4 | La motivación viene de ver progreso, no de registrar | "Sigo usándola porque veo la gráfica subir" | PRs celebrados en el momento, gráficos en el dashboard |
| H5 | Los novatos abandonan sin guía | Churn día 7 ~60% en apps sin planes | Onboarding que genera rutina IA en < 2 min |
| H6 | Sin señal en el gimnasio (sótanos) | 7/12 reportan mala cobertura | **Offline-first obligatorio**, no opcional |
| H7 | Cambiar la rutina sobre la marcha es común | "La prensa está ocupada" → sustituir ejercicio | Swap de ejercicio en 2 toques con sugerencia IA |

## 5. Principios de diseño (derivados)

1. **Velocidad ante todo**: registrar una serie = 1 toque (repite la anterior) o 2 toques (ajuste). Nunca teclado si se puede evitar.
2. **Thumb-first**: toda acción crítica en el tercio inferior de la pantalla.
3. **El timer nunca se pierde**: visible en todas las pantallas durante la sesión (pill flotante).
4. **Progresive disclosure**: RPE/RIR/tempo existen pero están colapsados para novatos; el modo avanzado los expone.
5. **Celebrar el progreso**: PR = confeti + haptic + badge, en el instante.
6. **Offline es el caso base**: la red es una mejora, no un requisito.
7. **La IA propone, el usuario dispone**: cada cambio de la IA es editable y explicado ("¿por qué?").

## 6. Momentos del journey y oportunidades

```
Descubre → Onboarding → Primera rutina → Primer entreno → Semana 1 → Hábito (día 30) → Renovación premium
   │            │              │               │              │            │
   │      Perfil + objetivo    │        Timer + registro      │      Racha + badges
   │      en 5 pantallas   Rutina IA        rápido        Resumen      Gráficos de
   │                       en 2 min      (WOW moment)     semanal      progreso (WOW 2)
```

- **Momento WOW 1**: terminar el primer entrenamiento y ver el resumen (volumen, PRs, tiempo).
- **Momento WOW 2**: día ~21, la gráfica de fuerza muestra tendencia ascendente clara.
- **Riesgo de churn**: días 3–7 (sin plan claro) y día ~45 (estancamiento) → la IA detecta plateau y propone deload/cambio.

## 7. Requisitos de accesibilidad

- Contraste WCAG AA mínimo (AAA en texto de datos críticos: peso/reps).
- Targets táctiles ≥ 48dp (56dp en pantalla de entrenamiento).
- Soporte completo de screen readers (TalkBack/VoiceOver) con live regions para el timer.
- Texto escalable hasta 200% sin pérdida de layout.
- Modo alto contraste y reducción de movimiento (desactiva confeti/animaciones).
- Haptics como canal redundante (fin de descanso, PR).
