# Retribución Flexible, Bonus y Dietas

TaxES permite modelar paquetes de compensación completos más allá del salario base en metálico, diferenciando exactamente qué conceptos tributan por IRPF, cuáles cotizan a la Seguridad Social y cuáles quedan exentos hasta su tope legal.

## Modos de retribución flexible

Puedes elegir el modo de imputación globalmente o **individualmente para cada beneficio**:

- **Sacrificio salarial (`salary_sacrifice`)**: el importe se descuenta de tu salario bruto en dinero para pagarlo en especie, reduciendo tu base de IRPF sin aumentar el coste bruto pactado. Respeta el **límite legal del 30 % del salario bruto** (art. 26.1 ET) y garantiza que el salario en metálico nunca baje del **SMI 2027 (18.004 €)**.
- **Extra empresa (`company_extra`)**: la empresa asume el beneficio por encima de tu salario bruto base, aumentando tu paquete retributivo total.

## Límites legales aplicados (2027)

| Concepto | Tope exento IRPF | ¿Cotiza Seguridad Social? | Base legal |
| :--- | :--- | :---: | :--- |
| **Tique comida** | Hasta `11 €/día` laborable (defecto 220 días = `2.420 €/año`) | Sí | Art. 45 RIRPF |
| **Tarjeta transporte público** | Hasta `1.500 €/año` | Sí | Art. 46 bis RIRPF |
| **Cheque guardería (0–3 años)** | **100 % exento** sin límite | Sí | Art. 42.3.b LIRPF |
| **Seguro médico privado** | `500 €/persona/año` (`1.500 €` si discapacidad) | Sí | Art. 42.3.c LIRPF |
| **Formación vinculada al puesto** | **100 % exento** | **No** | Art. 42.2.a LIRPF |
| **Acciones de la empresa** | Hasta `12.000 €/año` (mantenimiento 3 años) | Sí | Art. 42.3.f LIRPF |

!!! note "Exceso sobre el tope exento"
    Si introduces un importe superior al límite legal (por ejemplo, `2.000 €` en tarjeta transporte), TaxES deja exentos los primeros `1.500 €` y hace tributar automáticamente el exceso (`500 €`) en tu tipo marginal de IRPF.

## Variables, bonus y pagos en especie

Estos conceptos se suman siempre al salario base:

- **Bonus anual / comisiones**: tributa y cotiza. Si marcas **Bonus plurianual (> 2 años)**, se aplica la **reducción del 30 % en IRPF** sobre rendimientos irregulares (art. 18.2 LIRPF, base máxima `300.000 €`).
- **Plus teletrabajo**: tributa en IRPF y cotiza a la Seguridad Social.
- **Regalos, cesta de Navidad y cheques regalo**: tributan y cotizan; puedes indicar si la empresa asume el ingreso a cuenta.

## Dietas y kilometraje (art. 9 RIRPF)

Están exentos tanto de **IRPF** como de **Seguridad Social** hasta los siguientes topes:

- **Kilometraje en vehículo propio**: hasta `0,26 €/km` (Orden HFP/792/2023).
- **Dietas sin pernocta**: hasta `26,67 €/día` en España (`48,08 €/día` en el extranjero).
- **Dietas con pernocta**: hasta `53,34 €/día` en España (`91,35 €/día` en el extranjero).

Cualquier importe pagado por encima de esos límites pasa automáticamente a tributar y cotizar.
