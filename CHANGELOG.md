# Changelog

Todos los cambios notables en **TaxES** (Simulador Salarial y Fiscal de España) se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y el proyecto adopta [Versionado Semántico (SemVer 2.0.0)](https://semver.org/lang/es/) adaptado a cambios normativos y fiscales:

- **MAJOR (`major/*` → `X.0.0`):** Nuevo ejercicio fiscal (ej. transición a 2028), reforma fiscal estructural o cambio incompatible en el motor de cálculo.
- **MINOR (`feat/*` → `X.Y.0`):** Actualizaciones de escalas autonómicas/estatales por leyes aprobadas, nuevos beneficios o pestañas, actualizaciones de estadísticas INE/AEAT o mejoras de usabilidad.
- **PATCH (`fix/*`, `patch/*`, `hotfix/*` → `X.Y.Z`):** Correcciones de cálculo fiscal, erratas en mínimos/tramos, correcciones de interfaz o ajustes de documentación.

## [Unreleased]

## [Released]

## [1.3.0] — 2026-12-28 (@rorro6787)

### Added

- Añadida licencia **GNU General Public License v3.0 o posterior (`GPL-3.0-or-later`)** (`LICENSE`, `package.json`), badge de licencia en `README.md`, enlace a la licencia en el pie de página de la aplicación (`src/App.tsx`) y en la documentación MkDocs (`mkdocs.yml`, `docs/index.md` y `docs/index.en.md`).
- Añadidos **ESLint 9 y Prettier** (`eslint.config.js`, `.prettierrc`, `make lint`, `make format`) integrados en `make ci` y `.github/workflows/test.yml`.
- Añadidas plantillas de **Issues** (actualización normativa/ley fiscal y reporte de errores) y **Pull Request** en `.github/ISSUE_TEMPLATE/` y `.github/pull_request_template.md`.

### Changed

- Optimizado `.github/workflows/deploy.yml` para ejecutarse una sola vez por release (tras `Release Stamp` o manualmente vía `workflow_dispatch`), eliminando el despliegue redundante previo al estampado de versión.

## [1.2.0] — 2026-12-28 (@rorro6787)

### Added

- Inyectada automáticamente la versión de la aplicación (`version.txt`) en tiempo de compilación (`vite.config.ts` → `__APP_VERSION__`) y mostrada como insignia enlazada a GitHub Releases en la cabecera (`Header.tsx`) y el pie de página (`App.tsx`).

## [1.1.1] — 2026-12-28 (@rorro6787)

### Added

- Añadido acceso directo a la documentación (`Docs`) en la cabecera (`Header.tsx`, sincronizado con el idioma activo ES/EN) y enlace en el pie de página (`App.tsx`).

### Fixed

- Corregida la ruta relativa del logotipo hero en la portada inglesa de la documentación (`docs/index.en.md`: `../assets/logo.svg`) para que cargue correctamente en `/docs/en/`.

## [1.1.0] — 2026-12-28 (@rorro6787)

### Added

- Añadido selector nativo de idioma **Español ↔ English** en la documentación de usabilidad (`mkdocs-static-i18n`) con traducción completa de todas las páginas en inglés (`/docs/en/`).

### Fixed

- Automatizado el redespliegue de GitHub Pages (`.github/workflows/deploy.yml`) tras finalizar con éxito `Release Stamp` mediante `workflow_run`, asegurando que la documentación online (`/docs/`) muestre siempre la nueva versión estampada y el changelog actualizado sin intervención manual.

## [1.0.0] — 2026-12-28 (@rorro6787)

### Added

- **Motor fiscal completo de España 2027 (`src/fiscal/`):** Cálculo exacto de IRPF estatal y autonómico para las 17 Comunidades Autónomas + Ceuta y Melilla, incluyendo los 8 mínimos personales y familiares autonómicos propios, deducción del 60 % en Ceuta y Melilla (art. 68.4 LIRPF) y bonificación empresarial del 75 % en SS (RDL 22/2026), simulación opcional de La Palma (Canarias), y regímenes forales de País Vasco (ref. Bizkaia) y Navarra.
- **Seguridad Social 2027 y exención SMI 2027:** Base máxima (5.340,96 €/mes), base mínima (1.500,33 €/mes), MEI 2027 (1,00 %: 0,17 % trabajador / 0,83 % empresa), Cuota Adicional de Solidaridad en 3 tramos (1,38 % / 1,50 % / 1,75 %) y deducción estatal para SMI 2027 de 18.004 € (RDL 38/2026).
- **Retribución flexible, variables y coste total empresa:** Simulación en modo sacrificio salarial o extra empresa de tique comida, tarjeta transporte, cheque guardería, seguro médico, formación y acciones, junto con bonus (y plurianual −30 % art. 18.2 LIRPF), dietas, kilometraje y cotizaciones patronales por sector AT/EP.
- **Cálculo bidireccional y comparador territorial:** Soporte para 12 y 14 pagas, cálculo inverso Neto → Bruto, comparador instantáneo de los 19 territorios y panel de percentiles salariales con datos oficiales INE EAES 2024 / EPA 2025 / AEAT 2025 / INE ECV (comparación España + grupo de edad) y gráficas interactivas con tooltips.
- **Controles de usabilidad y accesibilidad:** Zoom nativo de página, modo claro/oscuro, traductor ES/EN en el navegador y diseño adaptable con desplazamiento dividido en escritorio.
- **CI/CD, versionado automatizado y documentación de usabilidad:** Flujo de releases semánticos (`release.yml`, `scripts/release_stamp.cjs`, `version.txt`, `Makefile`, `CODEOWNERS`), suite de verificación continua (`test.yml`, `docs.yml`), documentación de usuario con Material for MkDocs (`mkdocs.yml`, `docs/`) y reglas/skills de agentes en `.agents/`.

