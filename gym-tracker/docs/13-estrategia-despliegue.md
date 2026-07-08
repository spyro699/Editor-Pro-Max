# 13 · Estrategia de despliegue

## 1. Entornos

| Entorno | Propósito | Datos | Despliegue |
|---|---|---|---|
| `dev` | Desarrollo local | docker-compose (PG+Redis) | Manual |
| `staging` | QA, e2e, review apps | Snapshot anonimizado | Auto en merge a `main` |
| `production` | Usuarios | Real | Manual con aprobación (tag `v*`) |

## 2. Pipeline CI/CD (GitHub Actions)

```
PR → lint + unit + integración + build ─┐
                                        ├─ merge a main → build imagen → deploy staging → e2e smoke
tag v* → build firmado ─────────────────┴─ deploy prod (canary 10% → 100%) + submit stores
```

- **Backend**: imagen Docker multi-stage (node:22-alpine, dist + prisma engines), push a registry con SHA, despliegue en Kubernetes (o Fly.io/Railway al inicio) con **rolling update** y health checks (`/health` liveness, `/health/ready` readiness: PG+Redis).
- **Canary**: 10% de tráfico 30 min con alertas automáticas de error-rate; rollback = repuntar imagen anterior (1 comando, < 2 min).
- **Frontend móvil**: `flutter build` firmado en CI → TestFlight / Play Internal automático en `main`; producción por *staged rollout* (10 → 50 → 100%) tras QA.
- **Web**: `flutter build web` → CDN (CloudFront/Netlify) con atomic deploys.

## 3. Migraciones de BD

- `prisma migrate deploy` como **init step** antes del rollout de la nueva versión.
- Regla **expand → migrate → contract**: nunca borrar/renombrar columnas en el mismo release que las deja de usar (las apps móviles viejas conviven semanas).
- Backups: PITR (WAL) + snapshot diario, retención 30 días, restore ensayado trimestralmente.

## 4. Compatibilidad de versiones móviles

- La API es versionada (`/v1`); cambios breaking = `/v2` con periodo de convivencia ≥ 6 meses.
- Endpoint `GET /meta/min-version` → la app fuerza actualización solo por debajo del mínimo soportado.
- Feature flags (Unleash/ConfigCat) para activar funciones por cohorte sin release de stores.

## 5. Secretos y configuración

- Secretos en el gestor de la plataforma (AWS Secrets Manager / GitHub Environments), nunca en repo.
- Config del backend validada al arrancar (Joi) — un secreto faltante impide el boot, no falla en runtime.

## 6. Runbook de incidentes

- Alertas → PagerDuty. Severidades: SEV1 (API caída), SEV2 (sync degradado), SEV3 (IA caída → la app degrada elegantemente: sin IA, todo lo demás funciona; el cliente es offline-first, un outage de API no bloquea entrenar).
- Post-mortems sin culpa en 72h para SEV1/2.
