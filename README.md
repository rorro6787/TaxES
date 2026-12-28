<p align="center">
  <img src="public/favicon.svg" alt="TaxES Logo" width="96" />
</p>

<h1 align="center">TaxES — Simulador Salarial y Fiscal de España (2027)</h1>

<p align="center">
  <a href="https://github.com/rorro6787/TaxES/actions/workflows/test.yml"><img src="https://github.com/rorro6787/TaxES/actions/workflows/test.yml/badge.svg" alt="Test & Build" /></a>
  <a href="https://github.com/rorro6787/TaxES/actions/workflows/docs.yml"><img src="https://github.com/rorro6787/TaxES/actions/workflows/docs.yml/badge.svg" alt="Docs Check" /></a>
  <a href="https://github.com/rorro6787/TaxES/actions/workflows/deploy.yml"><img src="https://github.com/rorro6787/TaxES/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  <a href="https://github.com/rorro6787/TaxES/releases"><img src="https://img.shields.io/github/v/release/rorro6787/TaxES?sort=semver" alt="Latest Release" /></a>
  <a href="https://github.com/rorro6787/TaxES/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-GPLv3-blue.svg" alt="License: GPLv3" /></a>
  <a href="https://rorro6787.github.io/TaxES/docs/"><img src="https://img.shields.io/badge/docs-GitHub%20Pages-teal.svg" alt="Documentation" /></a>
  <a href="https://rorro6787.github.io/TaxES/"><img src="https://img.shields.io/badge/web%20app-TaxES%202027-10b981.svg" alt="Live Web App" /></a>
</p>

<p align="center">
  Calculadora salarial y fiscal en React + TypeScript + Vite + Tailwind CSS diseñada con foco absoluto en la <strong>exactitud normativa para el ejercicio 2027</strong> en las <strong>17 Comunidades Autónomas + Ceuta y Melilla</strong>.
</p>

<p align="center">
  <a href="https://rorro6787.github.io/TaxES/"><strong>🌐 Live Web App</strong></a> ·
  <a href="https://rorro6787.github.io/TaxES/docs/"><strong>📖 Documentación</strong></a> ·
  <a href="https://rorro6787.github.io/TaxES/docs/guia-rapida/inicio-rapido/"><strong>🚀 Guía Rápida</strong></a> ·
  <a href="https://rorro6787.github.io/TaxES/docs/normativa-fiscal/"><strong>⚖️ Normativa 2027</strong></a> ·
  <a href="CHANGELOG.md"><strong>📝 Changelog</strong></a>
</p>

---

## 🏛️ Arquitectura (Motor Fiscal Puro + SPA)

TaxES separa estrictamente el cálculo fiscal de la interfaz de usuario:

1. **Motor Fiscal Puro (`src/fiscal/`)**: Funciones TypeScript deterministas sin dependencias de React ni del DOM (`engine.ts`, `data2027.ts`, `salaryStats2027.ts`, `types.ts`), verificadas con tests unitarios en Vitest (`src/fiscal/__tests__/engine.test.ts`).
2. **Interfaz Interactiva SPA (`src/components/`)**: Aplicación estática sin backend desplegada en **GitHub Pages** y **Vercel**, con desplazamiento dividido en escritorio, zoom nativo, modo claro/oscuro y traductor ES/EN en el navegador.

---

## ✨ Capacidades Principales

- **Tramo Estatal y Tramo Autonómico exactos (2027):** Desglose dual y combinado tramo a tramo para los **19 territorios de España**, aplicando las escalas autonómicas 2027 aprobadas hasta dic. 2026 (rebaja −0,50 % en Madrid, −0,25 % en los primeros tramos de Andalucía, Aragón, Galicia y Extremadura, 8,75 % primer tramo en Castilla y León, escala deflactada +2,3 % en Canarias, tarifa 2027 Ley 5/2026 DT 3.ª en Comunitat Valenciana, reforma 8 tramos en Cataluña, etc.) y los **mínimos personales y familiares autonómicos propios** en las 8 CCAA que los han aprobado.
- **Ceuta y Melilla (art. 65 + art. 68.4 LIRPF + RDL 22/2026):** Escala estatal + escala complementaria estatal (tope 22,50 % desde 60.000 €), **deducción exacta del 60 %** en cuota íntegra y retenciones mensuales, y opción de bonificación empresarial del 75 % en Seguridad Social para contratos indefinidos.
- **Canarias (+ simulación Isla de La Palma):** Escala autonómica propia de 7 tramos deflactados para 2027 (9,00 % hasta 14.064 € – 26,00 %) + mínimo propio (5.606 €), aclarando que no existe deducción general del 60 % en el IRPF canario e incluyendo simulación opcional para **La Palma** (prorrogada hasta 2026 por RDL 23/2026; pendiente de prórroga estatal para 2027).
- **Regímenes Forales (País Vasco y Navarra 2027):** Tarifa foral única 2027 (0 % tramo estatal): País Vasco deflactado +3 % (1.º tramo hasta 18.630 €, minoración 1.664 € y deducciones familiares 2027 ref. Bizkaia) y Navarra con tarifa deflactada (5 % / 4 %) y mínimos personales/familiares incrementados un +5 % (1.138 € + complemento hasta 1.344 €).
- **Seguridad Social 2027 (RDL 46/2026 y RD 1013/2026):** Base máxima **5.340,96 €/mes** (+4,7 % legal; proyecto de Orden 5.341,20 €), base mínima **1.500,33 €/mes**, **MEI 2027 = 1,00 %** (0,17 % trabajador / 0,83 % empresa) y **Cuota Adicional de Solidaridad** en 3 tramos (1,38 % / 1,50 % / 1,75 %).
- **SMI 2027 exento de IRPF (RDL 38/2026):** Deducción estatal DA 61.ª / art. 85.3 RIRPF de **1.033,58 €** para el SMI de **18.004 €** (progresiva hasta 23.171,89 €, sin otras rentas no exentas > 6.500 €).
- **Estadísticas salariales oficiales (INE / AEAT):** Datos oficiales de **INE EAES 2024** (media 29.540,26 €, mediana 24.497,17 €, percentiles P10–P90, 17 CCAA y medias por edad), **INE EPA 2025**, **AEAT 2025** para Ceuta y Melilla e **INE ECV** (mediana neta equivalente 20.367 €), con gráficas interactivas y comparación por España + grupo de edad.
- **Retribución flexible, extras y coste total empresa:** Simulación exacta de tique comida, tarjeta transporte, cheque guardería, seguro médico, formación, acciones (sacrificio salarial o extra empresa), bonus (y plurianual −30 %), dietas, kilometraje y desglose completo de cotizaciones patronales por sector AT/EP.
- **12 y 14 pagas, cálculo inverso Neto → Bruto y comparador instantáneo de los 19 territorios.**

---

## 🛠️ Tech Stack

- **Framework & Tooling:** [Vite 6](https://vitejs.dev/) + [React 19](https://react.dev/) + [TypeScript 5.8](https://www.typescriptlang.org/) (strict).
- **Estilos e Iconos:** [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/).
- **Testing:** [Vitest 3](https://vitest.dev/) (suite de regresión fiscal y utilidades).
- **Documentación:** [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/) con sincronización automática de `version.txt` y `CHANGELOG.md` vía `docs/hooks.py`.

---

## ⚡ Inicio Rápido y Comandos (`Makefile`)

```bash
# Instalar dependencias
make install

# Servidor local de desarrollo (Vite)
make dev

# Puerta de calidad completa (typecheck + Vitest + build)
make ci

# Previsualizar documentación de usabilidad en local (MkDocs)
make docs-install
make docs-serve
make docs-build
```

---

## 🏷️ Versionado Semántico, Changelog y Releases

Este repositorio sigue **Versionado Semántico (SemVer 2.0.0)** automatizado mediante GitHub Actions ([`.github/workflows/release.yml`](.github/workflows/release.yml), [`scripts/release_stamp.cjs`](scripts/release_stamp.cjs) y [`version.txt`](version.txt)):

| Prefijo de rama | Bump SemVer | Cuándo usarlo |
| :--- | :--- | :--- |
| `major/*` | **Major** (`X.0.0`) | Nuevo ejercicio fiscal (ej. transición a 2028) o reforma estructural. |
| `feat/*` *(defecto)* | **Minor** (`X.Y.0`) | Escalas autonómicas/estatales aprobadas por ley, actualizaciones SS/SMI/INE o nuevas funcionalidades. |
| `fix/*`, `patch/*`, `hotfix/*` | **Patch** (`X.Y.Z`) | Correcciones de cálculo fiscal, erratas en tramos/mínimos o fixes de interfaz/docs. |

```bash
make branch                      # Crea una rama con el prefijo semántico adecuado
make release-dry-run BUMP=minor  # Previsualiza la siguiente versión sin modificar archivos
make version                     # Muestra la versión actual en version.txt
```

Consulta [CHANGELOG.md](CHANGELOG.md) y la guía de [Versionado y Releases](https://rorro6787.github.io/TaxES/docs/versionado-y-releases/) para más detalles.

---

## 🚀 Despliegue (GitHub Pages y Vercel)

- **GitHub Pages (automático en `main`):** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publica simultáneamente la aplicación web en [`https://rorro6787.github.io/TaxES/`](https://rorro6787.github.io/TaxES/) y la documentación MkDocs en [`https://rorro6787.github.io/TaxES/docs/`](https://rorro6787.github.io/TaxES/docs/).
- **Vercel:** El repositorio incluye `vercel.json` preconfigurado para Vite (`npx vercel --prod` o importación directa con `Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).

---

## 📄 Licencia

Distribuido bajo licencia **[GNU General Public License v3.0 o posterior (GPL-3.0-or-later)](LICENSE)**.
