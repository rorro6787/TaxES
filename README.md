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
- **Funcionarios Públicos 2027 (RDL 37/2026):** Retribuciones por subgrupo (`A1`, `A2`, `B`, `C1`, `C2`, `E`), trienios, Complemento de Destino (niveles 1–30), Complemento Específico, **recorte real en las 2 pagas extraordinarias** y cotización exacta según régimen (RGSS + MUFACE, RGSS sin MUFACE, Clases Pasivas + MUFACE, Interinos).
- **12 y 14 pagas, cálculo inverso Neto → Bruto y comparador instantáneo de las 19 regiones.**

## Desarrollo y tests

```bash
npm install
npm run dev      # Servidor local Vite
npm test         # Suite de tests unitarios (Vitest)
npm run build    # Verificación TypeScript + bundle de producción
```

## Despliegue en Vercel

El repositorio incluye `vercel.json` preconfigurado para Vite:

```bash
npx vercel --prod
```

O importa el repositorio directamente desde el panel de Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
