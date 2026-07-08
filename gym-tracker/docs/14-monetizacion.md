# 14 · Plan de monetización (Freemium + Premium)

## 1. Principio

**Gratis = registrar sin límites. Premium = inteligencia y profundidad.** Nunca secuestrar el tracking básico (mata la retención y las reseñas); cobrar por lo que cuesta dinero (IA) o aporta valor compuesto (analítica, nutrición avanzada).

## 2. Matriz Free vs Premium

| Función | Free | Premium |
|---|---|---|
| Registro de entrenamientos | ✔ Ilimitado | ✔ |
| Rutinas | 4 activas | Ilimitadas + plantillas premium |
| Biblioteca 1000+ ejercicios | ✔ | ✔ + vídeos técnica avanzada |
| Historial y gráficos | 3 meses | Completo + comparativas año |
| PRs automáticos y racha | ✔ | ✔ |
| IA Trainer | 10 mensajes/mes + 1 rutina generada | Ilimitado* + adaptación en vivo + detección plateau/deload |
| Nutrición | Registro manual + agua | Barcode + macros objetivo + integración con entrenos |
| Fotos de progreso | 1/mes | Ilimitadas + comparador |
| Estadísticas avanzadas (volumen por músculo, e1RM, frecuencia) | — | ✔ |
| Integraciones salud | Apple Health/Google Fit | + Garmin, Fitbit, Samsung |
| Exportar datos | CSV básico | CSV/JSON completo |
| Anuncios | **Sin anuncios** (dañan la marca premium) | — |

\* con fair use (200 mensajes/día).

## 3. Precios

| Plan | Precio | Notas |
|---|---|---|
| Mensual | 6,99 €/mes | Ancla de precio |
| **Anual** | 49,99 €/año (4,17 €/mes, −40%) | Plan héroe, destacado |
| Lifetime | 149,99 € | Early adopters, cash-flow inicial |
| Trial | 14 días premium completo | Al terminar onboarding (momento de máxima motivación) |

Precios regionalizados (paridad de poder adquisitivo) en LATAM/Asia. Objetivo de conversión free→premium: 4–6% a 12 meses (benchmark Hevy ~5%).

## 4. Momentos de paywall (contextuales, no intrusivos)

1. Fin del trial (email + push día 12 con resumen de valor: "Registraste 8 entrenos, 3 PRs…").
2. Al tocar una función premium (gráfico avanzado difuminado con CTA "Ver con Premium").
3. Mensaje 11 de IA en el mes: "Tu coach quiere seguir ayudándote →".
4. Detección de plateau (free ve el aviso, premium ve el plan de acción).

Nunca: paywall al abrir la app, ni interrumpiendo un entrenamiento.

## 5. Proyección (escenario base, 12 meses)

| Métrica | M3 | M6 | M12 |
|---|---|---|---|
| Descargas acumuladas | 25k | 90k | 300k |
| MAU | 8k | 30k | 100k |
| Suscriptores de pago | 250 | 1.400 | 5.500 |
| MRR | 1,2k € | 6,5k € | 26k € |
| Coste IA/usuario premium/mes | < 0,60 € | < 0,50 € | < 0,40 € (caché+modelos pequeños) |

## 6. Implementación

- RevenueCat como capa de suscripciones (App Store + Play + Stripe web) → un solo webhook de entitlements al backend (`user.entitlement = premium|free`).
- Los límites free se aplican **en backend** (la app solo pinta el estado) → sin bypass por parcheo del cliente.
