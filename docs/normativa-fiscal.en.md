# 2027 Spanish Tax Rules

This page summarizes the statutory rules implemented in the **TaxES** fiscal engine (`src/fiscal/data2027.ts` and `src/fiscal/engine.ts`).

!!! warning "Informational notice"
    TaxES is built for maximum legislative rigor with direct citations to official sources (BOE, regional gazettes, INE, and AEAT), but outputs are informational and do not replace professional tax advice or official AEAT filings.

## 1. 2027 National IRPF Scale (art. 63.1.1.º LIRPF)

Applies across the 15 Common Regime Autonomous Communities as well as Ceuta and Melilla:

| Taxable Base From (€) | Taxable Base To (€) | National Rate (%) |
| ---: | ---: | ---: |
| 0.00 | 12,450.00 | 9.50% |
| 12,450.00 | 20,200.00 | 12.00% |
| 20,200.00 | 35,200.00 | 15.00% |
| 35,200.00 | 60,000.00 | 18.50% |
| 60,000.00 | 300,000.00 | 22.50% |
| 300,000.00 | and above | 24.50% |

## 2. Regional Scales & Autonomous Minimums (2027)

TaxES incorporates all regional IRPF scales enacted through December 2026 for the 2027 tax year, including:

- **Madrid**: `−0.50%` cut across all regional brackets plus regional personal/family minimums.
- **Andalucía, Aragón, Galicia & Extremadura**: lower-bracket reductions (`−0.25%` per regional law) and enacted regional minimums.
- **Castilla y León**: `8.75%` first regional bracket.
- **Canary Islands**: 7-bracket regional scale deflated `+2.3%` (`9.00%` up to `€14,064` – `26.00%`) and regional personal minimum (`€5,606`), plus optional **La Palma** simulation (extended through 2026 by RDL 23/2026; pending 2027 national extension).
- **Comunitat Valenciana**: 2027 scale under Law 5/2026 DT 3.ª and regional minimums.
- **Catalonia**: 8-bracket regional reform.

Regional personal and family minimums are applied in all 8 Autonomous Communities that have enacted them.

## 3. Ceuta & Melilla

- **Complementary national scale** (DA 32.ª & art. 65 LIRPF): identical to the national scale up to `€60,000`, capped at `22.50%` from `€60,000` upwards.
- **60% tax deduction** (art. 68.4 LIRPF) on gross tax liability and monthly withholdings for income earned in Ceuta or Melilla.
- **75% employer Social Security rebate** (optional for permanent contracts, RDL 22/2026).

## 4. Foral Regimes (Basque Country & Navarre)

Foral territories apply a **single tax scale (0% national scale)**:

- **Basque Country (2027 Bizkaia reference)**: `+3%` deflated scale (1st bracket up to `€18,630`), `€1,664` general tax credit, and 2027 personal/family deductions.
- **Navarre (2027)**: deflated scale (`5%` / `4%`) and `+5%` higher personal/family allowances (`€1,138` + supplement up to `€1,344`).

## 5. 2027 Social Security (RDL 46/2026 & RD 1013/2026)

| Parameter | 2027 Value | Notes |
| :--- | :--- | :--- |
| **Max monthly base** | `€5,340.96/mo` (`€64,091.52/yr`) | Legal `+4.7%` increase (draft Order: `€5,341.20`). |
| **Min monthly base** | `€1,500.33/mo` (`€18,003.96/yr`) | Linked to the 2027 SMI. |
| **2027 MEI (total)** | `1.00%` | `0.17%` employee / `0.83%` employer. |
| **Additional Solidarity Quota** | `1.38%` / `1.50%` / `1.75%` | Applied in 3 tiers above the max base (1/6 employee, 5/6 employer). |

## 6. 2027 Minimum Wage (SMI) IRPF Exemption (RDL 38/2026)

Applies the national deduction (DA 61.ª / art. 85.3 RIRPF) of **`€1,033.58`** for the 2027 SMI of **`€18,004`**, phasing out progressively up to `€23,171.89` (for taxpayers without other non-exempt income above `€6,500`).
