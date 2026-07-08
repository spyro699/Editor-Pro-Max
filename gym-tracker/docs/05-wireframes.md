# 05 · Wireframes (todas las pantallas)

> Wireframes de baja fidelidad en ASCII. La alta fidelidad está en [`design/prototype.html`](../design/prototype.html) (abrir en navegador).
> Convención: `[■]` botón primario · `( )` chip/filtro · `▁▂▅▇` gráfico · `⋮` menú contextual.

## Mapa de pantallas

1. Onboarding (5 pasos) · 2. Dashboard · 3. Rutinas · 4. Detalle/editor de rutina · 5. Biblioteca de ejercicios · 6. Detalle de ejercicio · 7. **Entrenamiento activo** · 8. Resumen post-entreno · 9. Progreso · 10. Fotos de progreso · 11. Nutrición · 12. AI Trainer (chat) · 13. Calendario · 14. Estadísticas · 15. Logros · 16. Perfil/Ajustes

---

## 1. Onboarding (5 pantallas, < 2 min)

```
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│  ¡Bienvenido!    │ │ ¿Tu objetivo?    │ │ Sobre ti         │
│                  │ │ (Hipertrofia)    │ │ Edad   [ 29 ]    │
│   [logo/hero]    │ │ (Fuerza)         │ │ Sexo   (M)(F)(X) │
│                  │ │ (Definición)     │ │ Altura [178 cm]  │
│ Registra. Progre-│ │ (Recomposición)  │ │ Peso   [ 78 kg]  │
│ sa. Sin fricción.│ │ (Resistencia)    │ │ Experiencia:     │
│                  │ │ (Powerlifting)   │ │ (Novato)(Medio)  │
│ [■ Empezar    ]  │ │ (Pérdida peso)   │ │ (Avanzado)       │
│ [Ya tengo cuenta]│ │ [■ Continuar  ]  │ │ [■ Continuar  ]  │
└──────────────────┘ └──────────────────┘ └──────────────────┘
┌──────────────────┐ ┌──────────────────┐
│ ¿Dónde entrenas? │ │ Tu primera rutina│
│ (Gym completo)   │ │ ✦ IA generando…  │
│ (Gym básico)     │ │ ┌──────────────┐ │
│ (Casa c/ pesas)  │ │ │ Push · 6 ej. │ │
│ (Solo peso corp.)│ │ │ Pull · 6 ej. │ │
│ ¿Días/semana?    │ │ │ Legs · 7 ej. │ │
│ (2)(3)(4)(5)(6)  │ │ └──────────────┘ │
│ ¿Lesiones? [___] │ │ [■ Ver rutina ]  │
│ [■ Crear rutina] │ │ [Prefiero manual]│
└──────────────────┘ └──────────────────┘
```

## 2. Dashboard

```
┌────────────────────────────┐
│ Hola, Carlos 👋      🔔 ◉  │
│ Martes, 8 de julio         │
│ ┌────────────────────────┐ │
│ │ PRÓXIMO ENTRENO        │ │
│ │ Pull Day · 6 ejercicios│ │
│ │ ~55 min   [■ Empezar ] │ │
│ └────────────────────────┘ │
│ ┌─────────┐  ┌──────────┐  │
│ │🔥 Racha │  │⏱ Semana │  │
│ │ 12 días │  │ 3h 20min │  │
│ └─────────┘  └──────────┘  │
│ ┌─────────┐  ┌──────────┐  │
│ │⚖ 78,2kg│  │🏋 Volumen│  │
│ │ ▼0,3 sem│  │ 24.150 kg│  │
│ └─────────┘  └──────────┘  │
│ ┌────────────────────────┐ │
│ │🍗 Hoy: 1.840/2.600 kcal│ │
│ │ P 120g · C 180g · G 60g│ │
│ └────────────────────────┘ │
│ Objetivos  ────────────    │
│ ◔ Press banca 100kg (92%) │
│ ◑ Peso 76kg (54%)         │
├────────────────────────────┤
│ ⌂    ▤    ＋    ▁▂▅    ☰  │  ← nav: Inicio·Rutinas·Entrenar·Progreso·Más
└────────────────────────────┘
```

## 3. Rutinas (lista)

```
┌────────────────────────────┐
│ Rutinas          [＋ Nueva]│
│ (Mías)(Plantillas)(Archiv.)│
│ ┌────────────────────────┐ │
│ │ Push Day          ⋮    │ │  ⋮ → Duplicar / Compartir /
│ │ 6 ej · Pecho,Hombro,Trí│ │      Exportar / Archivar
│ │ Última vez: hace 2 días│ │
│ └────────────────────────┘ │
│ ┌────────────────────────┐ │
│ │ Pull Day          ⋮    │ │
│ └────────────────────────┘ │
│ [⇩ Importar rutina]        │
└────────────────────────────┘
```

## 4. Editor de rutina

```
┌────────────────────────────┐
│ ← Push Day        [Guardar]│
│ ┌────────────────────────┐ │
│ │ ≡ Press banca          │ │  ≡ = drag para reordenar
│ │ 4×8-10 · 80kg · RIR 2  │ │
│ │ Descanso 2:30 · notas… │ │
│ └────────────────────────┘ │
│ ┌─ SUPERSERIE ───────────┐ │
│ │ ≡ Aperturas + Flexiones│ │
│ │ 3×12 / 3×máx           │ │
│ └────────────────────────┘ │
│ [＋ Añadir ejercicio]      │
│ [⧉ Crear superserie]       │
└────────────────────────────┘
   Tocar un ejercicio abre bottom-sheet:
   series/reps/peso/RPE/RIR/tempo/descanso/notas/tipo de set
```

## 5–6. Biblioteca y detalle de ejercicio

```
┌────────────────────────────┐ ┌────────────────────────────┐
│ 🔍 Buscar ejercicio…       │ │ ← Press banca          ☆   │
│ (Músculo▾)(Equipo▾)(Nivel▾)│ │ ┌────────────────────────┐ │
│ (Tipo▾)(Popular▾)          │ │ │      [GIF/VIDEO]       │ │
│ ┌──┐ Press banca           │ │ └────────────────────────┘ │
│ │▶ │ Pecho · Barra · ★★★  │ │ Principal: Pectoral        │
│ └──┘                       │ │ Secundarios: Tríceps,Deltoi│
│ ┌──┐ Sentadilla            │ │ Equipo: Barra · Nivel: Med │
│ │▶ │ Cuádriceps · Barra    │ │ ▸ Instrucciones (1-2-3-4)  │
│ └──┘                       │ │ ▸ Errores comunes          │
│  … (scroll virtual 1000+)  │ │ ▸ Consejos                 │
│                            │ │ ▁▂▅▇ Tu historial y PR     │
└────────────────────────────┘ └────────────────────────────┘
```

## 7. Entrenamiento activo (pantalla crítica — una mano)

```
┌────────────────────────────┐
│ Pull Day        23:14 ⏸ ✔ │ ← duración total, pausar, terminar
│ ▓▓▓▓▓▓░░░░ 12/22 series    │
│                            │
│ DOMINADAS         2/4  ⋮  │ ← ⋮ swap ejercicio (IA sugiere)
│ Anterior: 5×8 @+10kg       │
│ ┌───┬────────┬──────┬────┐ │
│ │ # │  KG    │ REPS │ ✓  │ │
│ │ 1 │ +10    │  8   │ ✔  │ │
│ │ 2 │ +10    │  8   │ ✔  │ │
│ │ 3 │ [+10 ] │ [ 8] │ ◯  │ │ ← fila activa, valores pre-
│ │ 4 │  +10   │  8   │ ◯  │ │   cargados de la vez anterior
│ └───┴────────┴──────┴────┘ │
│  [ − 2,5 ]  [ + 2,5 ]      │ ← steppers gigantes (thumb zone)
│                            │
│ ┌────────────────────────┐ │
│ │ ██ DESCANSO  1:47 ██   │ │ ← timer siempre visible,
│ │ [−30s]  [Saltar] [+30s]│ │   persiste entre pantallas
│ └────────────────────────┘ │
│ [■■■  COMPLETAR SERIE  ■■■]│ ← 64dp, zona del pulgar
└────────────────────────────┘
  Al completar → autoavance a siguiente serie + timer arranca solo.
  PR detectado → confeti + haptic + "🏆 Nuevo PR: 5×8 @+12,5kg".
```

## 8. Resumen post-entreno

```
┌────────────────────────────┐
│        ✔ ¡Completado!      │
│ Pull Day · 58 min          │
│ ┌──────┐┌──────┐┌───────┐  │
│ │Volumen││Series││ PRs   │  │
│ │8.420kg││ 22   ││ 🏆 2  │  │
│ └──────┘└──────┘└───────┘  │
│ +180 XP · Racha: 13 🔥    │
│ ▁▂▅▇ volumen vs. semana ant│
│ [Compartir]  [■ Finalizar] │
└────────────────────────────┘
```

## 9–10. Progreso y fotos

```
┌────────────────────────────┐ ┌────────────────────────────┐
│ Progreso                   │ │ Fotos de progreso   [＋ 📷]│
│ (Semana)(Mes)(Año)         │ │ ┌─────────┐ ┌─────────┐    │
│ Peso corporal      78,2 kg │ │ │ 1 mar   │ │ 8 jul   │    │
│ ▇▆▅▅▄▄▃ ▼2,1kg en 8 sem   │ │ │ [foto]  │ │ [foto]  │    │
│ Grasa 16,2% · Músculo 36kg │ │ └─────────┘ └─────────┘    │
│ IMC 24,7                   │ │ [⇆ Comparar lado a lado]   │
│ Volumen semanal ▂▃▅▆▇     │ │ ── línea de tiempo ──▶     │
│ Fuerza (e1RM banca) ▃▅▆▇  │ │                            │
│ Medidas: brazo 38→39,5cm  │ │                            │
└────────────────────────────┘ └────────────────────────────┘
```

## 11. Nutrición

```
┌────────────────────────────┐
│ Hoy      1.840 / 2.600 kcal│
│ ◐ P 120/180g ◑ C … ◒ G …  │
│ 💧 1,5/3L  [+250ml][+500ml]│
│ Desayuno 420 kcal     [＋] │
│  · Avena 80g …             │
│ Comida 780 kcal       [＋] │
│ Cena —                [＋] │
│ [▦ Escanear código barras] │
└────────────────────────────┘
```

## 12. AI Trainer

```
┌────────────────────────────┐
│ ✦ Coach IA                 │
│ ┌────────────────────────┐ │
│ │ Sugerencias rápidas:   │ │
│ │ (Tengo 40 min)         │ │
│ │ (Entreno en casa hoy)  │ │
│ │ (Me duele el hombro)   │ │
│ └────────────────────────┘ │
│ 🧑 No puedo hacer sentadi- │
│    llas hoy                │
│ ✦ Entendido. Sustituyo por│
│   prensa 45° y zancadas.   │
│   ¿Por qué? → mismo patrón│
│   sin carga axial.         │
│   [✔ Aplicar a rutina]    │
│   [Ver cambios] [Deshacer] │
│ [Escribe…            ][➤] │
└────────────────────────────┘
```

## 13–15. Calendario, estadísticas, logros

```
┌────────────────────────────┐ ┌────────────────────────────┐
│ Julio 2026        ◀   ▶   │ │ Estadísticas               │
│ L M X J V S D              │ │ Total entrenos        184  │
│ ● ● ○ ● ✖ ● ─            │ │ Volumen total    1.2M kg   │
│ ● = entrenado ✖ = perdido │ │ Horas             142 h    │
│ ○ = planificado            │ │ Récords            37 🏆   │
│ Racha actual: 13 🔥        │ │ Ejercicio fav: Press banca │
│ [Planificar semana]        │ │ Músculo top: Pecho ▇▇▇    │
└────────────────────────────┘ │ kcal estimadas   96.400    │
                               └────────────────────────────┘
┌────────────────────────────┐
│ Nivel 14  ▓▓▓▓▓▓░░ 2.340 XP│
│ Insignias: 🥇🔥💪🏆…      │
│ Desafíos activos:          │
│ ◔ 100 series esta semana  │
│ Ranking personal: Top 8%   │
└────────────────────────────┘
```

## 16. Perfil / Ajustes

```
┌────────────────────────────┐
│ Perfil                     │
│ Edad·Sexo·Altura·Peso·Exp. │
│ Objetivo actual (Hipertrof)│
│ Lesiones: hombro dcho      │
│ Mi gimnasio / equipamiento │
│ ── Integraciones ──        │
│ Apple Health   [conectado] │
│ Google Fit / Garmin /      │
│ Fitbit / Samsung  [+]      │
│ ── App ──                  │
│ Tema (Auto)(Claro)(Oscuro) │
│ Unidades (kg)(lb)          │
│ Notificaciones ▸           │
│ Exportar datos · Privacidad│
└────────────────────────────┘
```
