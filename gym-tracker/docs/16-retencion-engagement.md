# 16 · Estrategia de retención y engagement

## 1. Modelo de hábito (Hook de Nir Eyal aplicado)

| Fase | Implementación |
|---|---|
| **Trigger externo** | Push "Hoy toca Pull Day 💪" a la hora habitual del usuario (aprendida, no fija) |
| **Trigger interno** | Llegar al gym → abrir la app (la app ES el plan del día) |
| **Acción** | Empezar entreno en 2 toques |
| **Recompensa variable** | PRs impredecibles + XP + resumen con datos que sorprenden |
| **Inversión** | Cada set registrado hace el historial (y las predicciones de la IA) más valioso → coste de cambio creciente |

## 2. Palancas por etapa del ciclo de vida

### Activación (día 0–1)
- Onboarding < 2 min que termina con **rutina lista** (aha moment inmediato).
- Primer entreno guiado con tooltips contextuales (3 máximo).
- Notificación día 1: "Tu rutina de mañana está lista".
- **Métrica**: % que completa 1er entreno en 72h (objetivo ≥ 45%).

### Construcción de hábito (día 2–30)
- **Racha** con "protector de racha" (1 día de gracia/semana + días de descanso planificados no la rompen — las rachas punitivas queman).
- Resumen semanal (domingo): volumen, PRs, comparativa vs semana anterior.
- Desafíos de arranque: "3 entrenos esta semana" → insignia.
- Recordatorios adaptativos: si el usuario entrena L-X-V, solo notificar esos días (respetar el silencio = confianza).

### Retención madura (día 30+)
- **Detección de plateau por IA** → intervención proactiva con plan ("Llevas 3 semanas sin progresar en banca; te propongo…"). Convierte el momento nº1 de churn en momento de valor.
- Informes mensuales tipo "Spotify Wrapped" (compartibles → adquisición orgánica).
- Contenido de profundidad progresiva: desbloquear métricas avanzadas (e1RM, tonelaje por músculo) al nivel 10 — la maestría como recompensa.

### Resurrección (inactivo 7/14/30 días)
- Día 7: "Tu racha te espera — entreno exprés de 30 min para volver" (la IA genera una sesión de reentrada suave, no culpabilizar).
- Día 14: email con su mejor PR histórico ("Recuerda lo que conseguiste").
- Día 30: encuesta de 1 pregunta + oferta win-back (premium −50% 3 meses).

## 3. Notificaciones (reglas de oro)

- Presupuesto máximo: **1 push/día** salvo las funcionales de sesión (timer).
- Todas accionables con deep link; todas desactivables por categoría (entrenar, agua, comida, sueño, peso, objetivos).
- Quiet hours por defecto 22:00–8:00 (hora local).
- A/B testing de copy con Firebase; matar cualquier notificación con open rate < 5%.

## 4. Gamificación con propósito

- XP por **consistencia y esfuerzo** (entrenar, PRs, racha), nunca por abrir la app (evita inflación sin valor).
- Insignias de identidad ("Club 100kg banca", "1 año de racha", "100.000 kg levantados") — coleccionables que cuentan una historia.
- Ranking **personal** (vs. tu pasado) por defecto; rankings sociales opt-in (evitar desmotivar a novatos).

## 5. Métricas norte y guardrails

| Métrica | Objetivo M12 | Guardrail |
|---|---|---|
| D1 / D7 / D30 retention | 60% / 35% / 22% | — |
| Entrenos/usuario activo/semana | ≥ 2,5 | No incentivar sobreentrenamiento (la IA avisa con >6 días seguidos) |
| % sesiones registradas completas | ≥ 85% | Si cae → problema de fricción en tracking |
| Push opt-out rate | < 15% | Si sube → recortar frecuencia |
| NPS | ≥ 50 | Encuesta in-app trimestral |
