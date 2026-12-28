# TaxES 2027 · Simulador Salarial y Fiscal de España

Calculadora salarial en React + TypeScript + Vite + Tailwind CSS lista para desplegar en **Vercel**, diseñada con foco absoluto en la **exactitud fiscal y laboral para el ejercicio 2027** en las **17 Comunidades Autónomas + Ceuta y Melilla**.

## Características principales

- **Tramo Estatal y Tramo Autonómico exactos (2027):** Desglose dual y combinado tramo a tramo para los 19 territorios de España, aplicando las **escalas autonómicas 2027 aprobadas hasta dic. 2026** (rebaja −0,50 % en Madrid, −0,25 % en los primeros tramos de Andalucía, Aragón, Galicia y Extremadura, 8,75 % primer tramo en Castilla y León, escala deflactada +2,3 % en Canarias, tarifa 2027 Ley 5/2026 DT 3.ª en Comunitat Valenciana, reforma 8 tramos en Cataluña, etc.) y los **mínimos personales y familiares autonómicos propios** en las 8 CCAA que los han aprobado.
- **Ceuta y Melilla (art. 65 + art. 68.4 LIRPF + RDL 22/2026):** Escala estatal + escala complementaria estatal (tope 22,50 % desde 60.000 €), **deducción exacta del 60 %** en cuota íntegra y retenciones mensuales, y opción de bonificación empresarial del 75 % en Seguridad Social para contratos indefinidos (RDL 22/2026).
- **Canarias (+ simulación Isla de La Palma):** Escala autonómica propia de 7 tramos deflactados para 2027 (9,00 % hasta 14.064 € – 26,00 %) + mínimo propio (5.606 €), aclarando que **no** existe deducción general del 60 % en el IRPF canario e incluyendo simulación opcional para **La Palma** (prorrogada hasta 2026 por RDL 23/2026; pendiente de prórroga estatal para 2027).
- **Regímenes Forales (País Vasco y Navarra 2027):** Tarifa foral única 2027 (0 % tramo estatal): País Vasco deflactado +3 % (1.º tramo hasta 18.630 €, minoración 1.664 € y deducciones familiares 2027 ref. Bizkaia) y Navarra con tarifa deflactada (5 % / 4 %) y mínimos personales/familiares incrementados un +5 % (1.138 € + complemento hasta 1.344 €).
- **Seguridad Social 2027 (RDL 46/2026 y RD 1013/2026):** Base máxima **5.340,96 €/mes** (+4,7 % legal; proyecto de Orden 5.341,20 €), base mínima **1.500,33 €/mes**, **MEI 2027 = 1,00 %** (0,17 % trabajador / 0,83 % empresa) y **Cuota Adicional de Solidaridad** en 3 tramos (1,38 % / 1,50 % / 1,75 %).
- **SMI 2027 exento de IRPF (RDL 38/2026):** Deducción estatal DA 61.ª / art. 85.3 RIRPF de **1.033,58 €** para el SMI de **18.004 €** (progresiva hasta 23.171,89 €, sin otras rentas no exentas > 6.500 €).
- **Estadísticas salariales oficiales (INE / AEAT):** Datos oficiales de la **INE EAES 2024** (publicada mayo 2026: media 29.540,26 €, mediana 24.497,17 €, percentiles exactos P10–P90, 17 CCAA y medias por edad), última referencia **INE EPA 2025** (nov. 2026), **AEAT 2025** para Ceuta y Melilla e **INE ECV** (mediana neta equivalente 20.367 €).
- **Retribución flexible, extras y coste total empresa:** Simulación exacta de tique comida, tarjeta transporte, cheque guardería, seguro médico, formación, acciones, bonus (y plurianual −30 %), dietas, kilometraje y desglose completo de cotizaciones patronales por sector AT/EP.
- **12 y 14 pagas, cálculo inverso Neto → Bruto y comparador instantáneo de las 19 regiones.**

## Desarrollo, tests y calidad (CI)

```bash
make install      # npm ci
make dev          # Servidor local Vite
make ci           # Puerta de calidad completa: typecheck + Vitest + build
```

## Versionado, Changelog y Releases

Este repositorio sigue **Versionado Semántico (SemVer 2.0.0)** automatizado mediante GitHub Actions (`.github/workflows/release.yml`, `scripts/release_stamp.cjs` y `version.txt`):

- **`major/*` (`X.0.0`):** Cambio de ejercicio fiscal (ej. transición a 2028) o reforma estructural.
- **`feat/*` (`X.Y.0`):** Nuevas escalas autonómicas/estatales aprobadas por ley, actualizaciones SS/SMI/INE o nuevas funcionalidades.
- **`fix/*`, `patch/*`, `hotfix/*` (`X.Y.Z`):** Correcciones de cálculo fiscal, erratas o mejoras menores.

```bash
make branch                      # Crea una rama con el prefijo semántico adecuado
make release-dry-run BUMP=minor  # Previsualiza la siguiente versión sin modificar archivos
make version                     # Muestra la versión actual en version.txt
```

Consulta [CHANGELOG.md](CHANGELOG.md) y la guía de [Versionado y Releases](docs/versionado-y-releases.md) para más detalles.

## Documentación de usabilidad

La documentación de usuario está construida con **Material for MkDocs** (`mkdocs.yml` y `docs/`):

```bash
make docs-install   # Instala mkdocs-material
make docs-serve     # Previsualización local con recarga en vivo
make docs-build     # Validación estricta (idéntica a .github/workflows/docs.yml)
```

## Despliegue en Vercel y GitHub Pages

El repositorio incluye `vercel.json` preconfigurado para Vite:

```bash
npx vercel --prod
```

O importa el repositorio directamente desde el panel de Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`). Además, cada `push` a `main` despliega automáticamente la aplicación en GitHub Pages mediante `.github/workflows/deploy.yml`.
