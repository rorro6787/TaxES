# Normativa Fiscal 2027

Esta página resume las reglas legales implementadas en el motor fiscal de **TaxES** (`src/fiscal/data2027.ts` y `src/fiscal/engine.ts`).

!!! warning "Aviso orientativo"
    TaxES se diseña con máximo rigor normativo y trazabilidad a fuentes oficiales (BOE, boletines autonómicos, INE y AEAT), pero los resultados tienen carácter informativo y no sustituyen el asesoramiento fiscal profesional ni el modelo oficial de la AEAT.

## 1. IRPF Estatal 2027 (art. 63.1.1.º LIRPF)

Aplicable en las 15 CCAA de régimen común y en Ceuta y Melilla:

| Base liquidable desde (€) | Base liquidable hasta (€) | Tipo estatal (%) |
| ---: | ---: | ---: |
| 0,00 | 12.450,00 | 9,50 % |
| 12.450,00 | 20.200,00 | 12,00 % |
| 20.200,00 | 35.200,00 | 15,00 % |
| 35.200,00 | 60.000,00 | 18,50 % |
| 60.000,00 | 300.000,00 | 22,50 % |
| 300.000,00 | en adelante | 24,50 % |

## 2. Escalas Autonómicas y Mínimos Propios (2027)

TaxES incorpora las escalas autonómicas aprobadas hasta diciembre de 2026 para el ejercicio 2027, entre ellas:

- **Madrid**: rebaja de `−0,50 %` en todos los tramos autonómicos y mínimos autonómicos propios.
- **Andalucía, Aragón, Galicia y Extremadura**: ajustes en los primeros tramos (`−0,25 %` según normativa autonómica) y mínimos propios donde están aprobados.
- **Castilla y León**: primer tramo autonómico al `8,75 %`.
- **Canarias**: escala propia de 7 tramos deflactada `+2,3 %` (`9,00 %` hasta `14.064 €` – `26,00 %`) y mínimo propio (`5.606 €`), más simulación opcional para la **Isla de La Palma** (prorrogada hasta 2026 por RDL 23/2026; pendiente de prórroga estatal para 2027).
- **Comunitat Valenciana**: tarifa 2027 conforme a Ley 5/2026 DT 3.ª y mínimos propios.
- **Cataluña**: reforma de 8 tramos autonómicos.

En total se aplican los **mínimos personales y familiares autonómicos propios** en las 8 CCAA que los han aprobado.

## 3. Ceuta y Melilla

- **Escala complementaria estatal** (DA 32.ª y art. 65 LIRPF): idéntica a la estatal hasta `60.000 €`, con tope en el `22,50 %` a partir de `60.000 €`.
- **Deducción del 60 %** (art. 68.4 LIRPF) sobre cuota íntegra y retenciones mensuales para rentas obtenidas en Ceuta o Melilla.
- **Bonificación empresarial del 75 % en Seguridad Social** (opcional para contratos indefinidos, RDL 22/2026).

## 4. Regímenes Forales (País Vasco y Navarra)

Los territorios forales tributan con **tarifa única (0 % tramo estatal)**:

- **País Vasco (referencia Bizkaia 2027)**: tarifa deflactada `+3 %` (1.º tramo hasta `18.630 €`), minoración general de `1.664 €` y deducciones personales/familiares 2027.
- **Navarra (2027)**: tarifa deflactada (`5 %` / `4 %`) y mínimos personales/familiares incrementados un `+5 %` (`1.138 €` + complemento hasta `1.344 €`).

## 5. Seguridad Social 2027 (RDL 46/2026 y RD 1013/2026)

| Parámetro | Valor 2027 | Notas |
| :--- | :--- | :--- |
| **Base máxima mensual** | `5.340,96 €/mes` (`64.091,52 €/año`) | Incremento legal `+4,7 %` (proyecto de Orden: `5.341,20 €`). |
| **Base mínima mensual** | `1.500,33 €/mes` (`18.003,96 €/año`) | Vinculada al SMI 2027. |
| **MEI 2027 (total)** | `1,00 %` | `0,17 %` trabajador / `0,83 %` empresa. |
| **Cuota Adicional de Solidaridad** | `1,38 %` / `1,50 %` / `1,75 %` | Aplicada en 3 tramos sobre el exceso de la base máxima (reparto 1/6 trabajador, 5/6 empresa). |

## 6. Exención SMI 2027 en IRPF (RDL 38/2026)

Se aplica la deducción estatal DA 61.ª / art. 85.3 RIRPF de **`1.033,58 €`** para el SMI 2027 de **`18.004 €`**, con reducción progresiva hasta `23.171,89 €` (para contribuyentes sin otras rentas no exentas superiores a `6.500 €`).
