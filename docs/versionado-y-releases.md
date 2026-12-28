# Versionado y Releases

TaxES adopta **Versionado Semántico (SemVer 2.0.0)** automatizado mediante GitHub Actions para que cada cambio normativo, mejora funcional o corrección de cálculo quede trazado en una versión inmutable y un changelog público.

## Política SemVer para cambios legales y de producto

| Tipo de versión | Prefijo de rama | Cuándo utilizarlo en TaxES | Ejemplo |
| :--- | :--- | :--- | :--- |
| **MAJOR** (`X.0.0`) | `major/*` | Cambio de ejercicio fiscal (ej. migración a 2028), reforma fiscal estructural o cambio incompatible del motor de cálculo. | `major/v1-release`, `major/ejercicio-2028` |
| **MINOR** (`X.Y.0`) | `feat/*` *(por defecto)* | Nuevas escalas autonómicas/estatales aprobadas en ley, actualización de bases SS/SMI, nuevas estadísticas INE/AEAT, nuevos beneficios o mejoras de interfaz. | `feat/irpf-valencia-2027`, `feat/ine-eaes-2025` |
| **PATCH** (`X.Y.Z`) | `fix/*`, `patch/*`, `hotfix/*` | Corrección de errores de cálculo fiscal, erratas en tramos/mínimos, correcciones visuales o ajustes de documentación. | `fix/minimo-descendientes-canarias` |

## Fuente única de verdad

- [`version.txt`](https://github.com/rorro6787/TaxES/blob/main/version.txt) es la fuente única de verdad de la versión actual (`X.Y.Z`).
- **Nunca edites manualmente** `version.txt` ni el campo `"version"` de `package.json`.
- Al hacer merge de una Pull Request en `main`, el workflow [`.github/workflows/release.yml`](https://github.com/rorro6787/TaxES/blob/main/.github/workflows/release.yml):
  1. Detecta el tipo de incremento (`major`, `minor` o `patch`) a partir del prefijo de la rama de la PR.
  2. Ejecuta `node scripts/release_stamp.cjs` para mover las entradas de `## [Unreleased]` en `CHANGELOG.md` a la nueva versión `## [X.Y.Z] — YYYY-MM-DD (@autor)` y actualizar `version.txt` y `package.json`.
  3. Crea el commit de release (`[skip ci]`), etiqueta el repositorio con `vX.Y.Z` y publica automáticamente la **GitHub Release** con las notas extraídas de `CHANGELOG.md`.

## Flujo de trabajo recomendado

```bash
# 1. Crear una rama con el prefijo semántico adecuado
make branch

# 2. Implementar cambios + tests y registrar la nota en CHANGELOG.md bajo ## [Unreleased]
# 3. Validar la puerta de calidad completa antes de abrir la PR
make ci
make docs-build

# 4. (Opcional) Previsualizar qué versión se generará sin modificar archivos
make release-dry-run BUMP=minor
```

## Requisitos de configuración en GitHub

Para que `.github/workflows/release.yml` pueda crear commits de release en `main`, etiquetar `vX.Y.Z` y publicar la GitHub Release incluso con protección de rama activa, el repositorio requiere los secretos de la GitHub App de releases:

- `RELEASE_APP_ID`
- `RELEASE_APP_PRIVATE_KEY`

También es posible disparar una release manual desde **Actions → Release Stamp → Run workflow** seleccionando el tipo de incremento (`minor`, `patch`, `major`).
