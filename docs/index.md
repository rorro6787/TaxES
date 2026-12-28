---
hide:
  - navigation
---

<div class="taxes-hero" markdown>
<img src="assets/logo.svg" alt="TaxES Logo" class="taxes-hero-logo">
<div class="taxes-hero-body" markdown>
<div class="taxes-badges">
  <span class="taxes-badge">v{{ taxes_version }}</span>
  <span class="taxes-badge">Ejercicio {{ taxes_fiscal_year }}</span>
  <span class="taxes-badge">{{ taxes_territories_count }} Territorios</span>
  <span class="taxes-badge">IRPF + SS + Retribución Flexible</span>
  <span class="taxes-badge">GPL-3.0-or-later</span>
</div>

# TaxES — Simulador Salarial y Fiscal de España

Calculadora interactiva de nómina y fiscalidad diseñada para ofrecer **exactitud normativa en el ejercicio {{ taxes_fiscal_year }}** en las **17 Comunidades Autónomas, Ceuta y Melilla**, con cálculo bidireccional Bruto ↔ Neto, retribución flexible, coste total empresa y percentiles oficiales INE/AEAT.

<div class="taxes-hero-actions" markdown>
[Abrir Simulador Web](https://rorro6787.github.io/TaxES/){ .md-button .md-button--primary }
[Primeros Pasos](guia-rapida/inicio-rapido.md){ .md-button }
[Normativa Fiscal 2027](normativa-fiscal.md){ .md-button }
</div>
</div>
</div>

## Qué puedes hacer con TaxES

<div class="grid cards" markdown>

-   :material-calculator-variant:{ .lg .middle } **Cálculo Exacto Bruto ↔ Neto**

    ---

    Calcula tu salario neto anual y mensual en **12 o 14 pagas**, o invierte el cálculo (**Neto → Bruto**) para negociar una oferta salarial con precisión al céntimo.

    [:octicons-arrow-right-24: Primeros pasos](guia-rapida/inicio-rapido.md)

-   :material-map-marker-radius:{ .lg .middle } **Los 19 Territorios de España**

    ---

    Aplica la escala estatal + autonómica de cada CCAA (incluyendo sus 8 mínimos propios), la **deducción del 60 % en Ceuta y Melilla**, la simulación de **La Palma** y las tarifas forales de **País Vasco y Navarra**.

    [:octicons-arrow-right-24: Normativa Fiscal 2027](normativa-fiscal.md)

-   :material-gift-outline:{ .lg .middle } **Retribución Flexible, Bonus y Dietas**

    ---

    Simula tique comida, transporte, guardería, seguro médico, formación y acciones (modo sacrificio salarial o extra empresa), además de bonus plurianuales (−30 %), dietas y kilometraje.

    [:octicons-arrow-right-24: Retribución Flexible](guia-uso/retribucion-flexible.md)

-   :material-chart-bar:{ .lg .middle } **Percentiles, Tramos y Coste Empresa**

    ---

    Compara tu salario frente a las estadísticas oficiales **INE EAES / EPA / ECV y AEAT** (España, CCAA y grupo de edad), inspecciona cada tramo de IRPF y consulta el coste laboral total para la empresa.

    [:octicons-arrow-right-24: Pestañas y Análisis](guia-uso/pestanas-y-analisis.md)

-   :material-tag-multiple-outline:{ .lg .middle } **Versionado por Cambios Normativos**

    ---

    Cada actualización legal (BOE, presupuestos autonómicos, bases de Seguridad Social o SMI) se versiona mediante SemVer y queda trazada en el changelog oficial.

    [:octicons-arrow-right-24: Versionado y Releases](versionado-y-releases.md)

</div>

## Cobertura territorial ({{ taxes_fiscal_year }})

| Régimen fiscal | Territorios incluidos | Particularidades aplicadas |
| :--- | :--- | :--- |
| **Régimen Común** | 15 Comunidades Autónomas (Andalucía, Aragón, Asturias, Illes Balears, Canarias, Cantabria, Castilla-La Mancha, Castilla y León, Cataluña, Comunitat Valenciana, Extremadura, Galicia, Madrid, Región de Murcia, La Rioja) | Escala estatal + escala autonómica vigente, mínimos autonómicos propios (en las 8 CCAA que los aprueban), exención SMI 2027 y simulación opcional de La Palma en Canarias. |
| **Ciudades Autónomas** | Ceuta y Melilla | Escala estatal + escala complementaria estatal (tope 22,50 % desde 60.000 €), deducción del 60 % en cuota y retenciones (art. 68.4 LIRPF) y bonificación empresarial del 75 % en SS (RDL 22/2026). |
| **Régimen Foral** | País Vasco (ref. Bizkaia) y Comunidad Foral de Navarra | Tarifa foral única (0 % tramo estatal), deflactaciones y minoraciones/deducciones personales y familiares propias del ejercicio 2027. |

## Flujo de uso en 30 segundos

```mermaid
flowchart LR
    A["1. Elige Bruto→Neto o Neto→Bruto"] --> B["2. Selecciona CCAA, pagas y familia"]
    B --> C["3. Añade retribución flexible y extras (opcional)"]
    C --> D["4. Explora Resumen, Percentil, Tramos, Coste Empresa y Comparador"]
```
