# Configuración Salarial y Familiar

El panel izquierdo concentra todos los parámetros que alimentan el motor fiscal (`src/fiscal/engine.ts`). Cualquier cambio recalcula al instante las 6 pestañas de resultados.

## Parámetros básicos

| Campo | Valores / Rango | Impacto en el cálculo |
| :--- | :--- | :--- |
| **Sentido del cálculo** | `Bruto → Neto` / `Neto → Bruto` | Define si el importe introducido es salario bruto anual o el neto anual objetivo. |
| **Importe anual (€)** | Valor numérico libre + accesos rápidos | Base sobre la que se calculan cotizaciones a la Seguridad Social, retribución flexible e IRPF. |
| **Comunidad / Ciudad Autónoma** | 19 territorios | Selecciona la tarifa autonómica/foral, los mínimos autonómicos propios (si existen) y deducciones territoriales. |
| **Pagas** | `12` o `14` pagas | Divide el salario neto anual en 12 mensualidades prorrateadas o en 12 mensualidades + 2 pagas extraordinarias (verano y Navidad). |
| **Tipo de contrato** | `Indefinido` / `Temporal` | Modifica el tipo de cotización por desempleo del trabajador (`1,55 %` indefinido vs `1,60 %` temporal) y de la empresa (`5,50 %` vs `6,70 %`). |

## Opciones avanzadas (situación personal y familiar)

Accesibles desde el botón **Opciones avanzadas**:

### Situación familiar y descendientes

- **Situación familiar**: afecta a la reducción por tributación conjunta cuando procede y al contexto familiar en el cálculo de mínimos.
- **Hijos a cargo**: aplica el mínimo por descendientes (estatal o el propio de la CCAA en régimen común; o las deducciones familiares en País Vasco y Navarra).
- **Hijos menores de 3 años**: añade el incremento adicional por cada hijo menor de 3 años.
- **Ascendientes a cargo (`≥ 65` y `≥ 75` años)**: suma el mínimo por ascendientes correspondiente.

### Edad y discapacidad

- **Tramo de edad**: incrementa el mínimo del contribuyente a partir de los 65 años y de los 75 años.
- **Discapacidad**: aplica el mínimo por discapacidad (`33 %–64 %` o `≥ 65 % / movilidad reducida`) y los gastos deducibles ampliados para trabajadores activos con discapacidad (art. 19.2.f LIRPF).

### Opciones territoriales y sectoriales

- **Ceuta y Melilla**: activa por defecto la **deducción del 60 % en IRPF** (art. 68.4 LIRPF) y permite simular la **bonificación empresarial del 75 % en Seguridad Social** para contratos indefinidos (RDL 22/2026).
- **Canarias (Isla de La Palma)**: permite activar opcionalmente la deducción del 60 % para residentes en La Palma (pendiente de prórroga estatal para 2027).
- **Sector AT/EP (Coste empresa)**: selecciona la tarifa orientativa de primas CNAE-2025 a cargo exclusivo de la empresa (`Oficinas 1,50 %`, `Comercio/Hostelería 2,00 %`, `Industria/Logística 3,35 %`, `Construcción/Transporte 6,70 %`).
