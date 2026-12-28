---
hide:
  - navigation
---

<div class="taxes-hero" markdown>
<img src="../assets/logo.svg" alt="TaxES Logo" class="taxes-hero-logo">
<div class="taxes-hero-body" markdown>
<div class="taxes-badges">
  <span class="taxes-badge">v{{ taxes_version }}</span>
  <span class="taxes-badge">Tax Year {{ taxes_fiscal_year }}</span>
  <span class="taxes-badge">{{ taxes_territories_count }} Territories</span>
  <span class="taxes-badge">IRPF + Social Security + Flexible Benefits</span>
  <span class="taxes-badge">GPL-3.0-or-later</span>
</div>

# TaxES — Spanish Salary & Tax Simulator

Interactive payroll and tax calculator built for **legal accuracy in the {{ taxes_fiscal_year }} Spanish fiscal year** across all **17 Autonomous Communities, Ceuta, and Melilla**, with bidirectional Gross ↔ Net calculation, flexible compensation, total employer cost, and official INE/AEAT salary percentiles.

<div class="taxes-hero-actions" markdown>
[Open Web Simulator](https://rorro6787.github.io/TaxES/){ .md-button .md-button--primary }
[Getting Started](guia-rapida/inicio-rapido.md){ .md-button }
[2027 Tax Rules](normativa-fiscal.md){ .md-button }
</div>
</div>
</div>

## What you can do with TaxES

<div class="grid cards" markdown>

-   :material-calculator-variant:{ .lg .middle } **Exact Gross ↔ Net Calculation**

    ---

    Compute your annual and monthly net salary in **12 or 14 installments**, or reverse-calculate (**Net → Gross**) to negotiate a job offer with cent-level precision.

    [:octicons-arrow-right-24: Getting Started](guia-rapida/inicio-rapido.md)

-   :material-map-marker-radius:{ .lg .middle } **All 19 Spanish Territories**

    ---

    Applies the national + regional IRPF scale for each Autonomous Community (including all 8 regional personal/family minimums), the **60% deduction in Ceuta & Melilla**, optional **La Palma** simulation, and **Basque Country & Navarre** foral tax scales.

    [:octicons-arrow-right-24: 2027 Tax Rules](normativa-fiscal.md)

-   :material-gift-outline:{ .lg .middle } **Flexible Benefits, Bonus & Per Diems**

    ---

    Model meal vouchers, transit cards, childcare vouchers, private health insurance, training, and company shares (salary sacrifice or company extra), plus multi-year bonuses (−30%), per diems, and mileage.

    [:octicons-arrow-right-24: Flexible Benefits](guia-uso/retribucion-flexible.md)

-   :material-chart-bar:{ .lg .middle } **Percentiles, Brackets & Employer Cost**

    ---

    Benchmark your salary against official **INE EAES / EPA / ECV & AEAT** data (Spain, region, and age bracket), inspect every IRPF tax bracket, and review the full employer payroll cost.

    [:octicons-arrow-right-24: Result Tabs & Analysis](guia-uso/pestanas-y-analisis.md)

-   :material-tag-multiple-outline:{ .lg .middle } **Law-Driven Semantic Versioning**

    ---

    Every legislative update (BOE, regional budgets, Social Security bases, or minimum wage) is versioned with SemVer and traced in the official changelog.

    [:octicons-arrow-right-24: Versioning & Releases](versionado-y-releases.md)

</div>

## Territorial coverage ({{ taxes_fiscal_year }})

| Tax Regime | Territories Covered | Key Rules Applied |
| :--- | :--- | :--- |
| **Common Regime** | 15 Autonomous Communities (Andalucía, Aragón, Asturias, Illes Balears, Canarias, Cantabria, Castilla-La Mancha, Castilla y León, Cataluña, Comunitat Valenciana, Extremadura, Galicia, Madrid, Región de Murcia, La Rioja) | National + regional IRPF scales, regional personal/family minimums (in the 8 regions that enacted them), 2027 SMI exemption, and optional La Palma simulation in Canarias. |
| **Autonomous Cities** | Ceuta & Melilla | National + complementary national scale (22.50% cap from €60,000), 60% deduction on tax liability and monthly withholdings (art. 68.4 LIRPF), and optional 75% employer SS rebate (RDL 22/2026). |
| **Foral Regimes** | Basque Country (Bizkaia ref.) & Navarre | Single foral tax scale (0% national scale), 2027 inflation adjustments, and regional personal/family deductions. |

## 30-second workflow

```mermaid
flowchart LR
    A["1. Choose Gross→Net or Net→Gross"] --> B["2. Select Region, Installments & Family"]
    B --> C["3. Add Flexible Benefits & Extras (optional)"]
    C --> D["4. Explore Summary, Percentile, Brackets, Employer Cost & Region Comparator"]
```
