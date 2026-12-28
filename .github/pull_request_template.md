## Resumen

<!-- Describe brevemente qué cambia esta PR y por qué. -->

## Tipo de versión (SemVer)

- [ ] `major/*` — Nuevo ejercicio fiscal o cambio incompatible (`X.0.0`)
- [ ] `feat/*` — Nueva funcionalidad, actualización normativa/legal o mejora (`X.Y.0`)
- [ ] `fix/*` — Corrección de cálculo fiscal, bug de UI o documentación (`X.Y.Z`)

## Checklist obligatorio

- [ ] Entrada añadida en `CHANGELOG.md` bajo `## [Unreleased]` (sin editar manualmente `version.txt` ni `package.json`).
- [ ] Si hay cambios fiscales/estadísticos: cita legal/oficial añadida en `src/fiscal/` y tests de regresión en `src/fiscal/__tests__/engine.test.ts`.
- [ ] Si hay cambios visibles para el usuario: documentación actualizada en `docs/` (ES y EN) y `README.md` si procede.
- [ ] `make ci` ejecutado y en verde (`lint`, `typecheck`, `test`, `build`).
