# 11 · Plan de desarrollo por sprints

Equipo asumido: 2 Flutter, 2 backend, 1 diseño, 1 PM/QA. Sprints de 2 semanas. **MVP en 12 semanas (S1–S6), lanzamiento público en S10.**

## Fase 0 — Fundaciones (Sprint 0, 1 semana)
- Monorepo, CI/CD (lint+test+build en PR), entornos dev/staging, Docker compose.
- Design tokens + tema Flutter + esqueleto de navegación.
- Esquema Prisma inicial + seed de 1000 ejercicios (dataset curado).

## Sprint 1 — Auth + Perfil
- Registro/login email + OAuth Google/Apple; refresh rotation.
- Onboarding 5 pasos (perfil, objetivo, equipamiento, lesiones).
- **DoD**: usuario crea cuenta y perfil en móvil y web; e2e de auth verde.

## Sprint 2 — Biblioteca + Rutinas
- Biblioteca con búsqueda/filtros offline; detalle con GIF/instrucciones/errores.
- CRUD de rutinas: ejercicios, series, reps, peso, RPE/RIR/tempo/descanso/notas.
- Superseries/dropsets/giant sets/circuitos (groupId). Duplicar.

## Sprint 3 — Tracking de entrenamiento ⭐ (corazón del producto)
- Pantalla de entrenamiento activo: SetRow, steppers, autocompletado con sesión anterior, timer persistente, autoavance.
- Detección de PR en vivo + celebración. Resumen post-entreno.
- **DoD**: registrar serie en ≤2 toques; sesión sobrevive kill de app; 60fps con 40 ejercicios.

## Sprint 4 — Offline-first + Sync
- Drift completo + outbox + SyncEngine (push/pull, idempotencia, LWW).
- Modo avión de punta a punta: entrenar, cerrar, reabrir, sincronizar.
- **DoD**: suite e2e de sync con conflictos simulados verde.

## Sprint 5 — Dashboard + Progreso
- Dashboard (8 widgets). Métricas corporales + gráficos (semana/mes/año).
- Estadísticas pre-agregadas (workers BullMQ). Calendario con rachas.

## Sprint 6 — IA Trainer v1 → **MVP interno / beta cerrada**
- Generación de rutina en onboarding; chat con contexto de perfil e historial.
- Adaptaciones: "40 minutos", "sin sentadillas", "en casa", "dolor de hombro" (tools + diff aplicable).
- Presupuestos y límites de uso; caché.

## Sprint 7 — Nutrición
- Registro de comidas/macros/agua; barcode scanner; base Open Food Facts.

## Sprint 8 — Gamificación + Notificaciones
- XP, niveles, insignias, desafíos, ranking personal.
- Recordatorios (entrenar/agua/peso/dormir) con FCM + preferencias.

## Sprint 9 — Fotos + Objetivos + Integraciones v1
- Fotos de progreso (S3 presign, comparador, timeline). Objetivos con seguimiento.
- Apple Health + Google Fit (peso, entrenos, calorías).

## Sprint 10 — Hardening → **Lanzamiento público**
- Monetización (paywall, suscripciones, restore). Accesibilidad AA. Perf budget.
- Pentest básico, RGPD (export/delete), stores (ASO, screenshots).

## Post-lanzamiento (S11+)
- Garmin/Fitbit/Samsung; compartir/importar rutinas con código; deload automático v2; comunidad (fase 2 del roadmap).

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Sync offline se complica | Sprint 4 dedicado; diseño append-mostly desde el modelo de datos |
| Dataset de 1000 ejercicios | Comprar/licenciar dataset + curación desde Sprint 0 (camino crítico de contenido) |
| Coste IA | Límites free tier desde v1, métricas de coste por usuario en dashboard interno |
| Rendimiento en gama baja | Perf budget en CI desde Sprint 3, dispositivos de prueba Android gama media |
