# Salary & Family Setup

The left panel gathers all inputs consumed by the fiscal engine (`src/fiscal/engine.ts`). Every change recalculates all 6 result tabs instantaneously.

## Core inputs

| Field | Values / Range | Impact on Calculation |
| :--- | :--- | :--- |
| **Calculation direction** | `Gross → Net` / `Net → Gross` | Determines whether the entered amount is annual gross salary or target annual net salary. |
| **Annual amount (€)** | Free numeric input + quick presets | Base used to compute Social Security contributions, flexible benefits, and IRPF. |
| **Region (CCAA / City)** | 19 territories | Selects the regional/foral tax scale, regional personal/family minimums (if any), and territorial deductions. |
| **Installments** | `12` or `14` payments | Splits annual net into 12 prorated monthly payslips or 12 regular months + 2 extra pays (summer & Christmas). |
| **Contract type** | `Permanent` / `Fixed-term` | Changes unemployment Social Security rates for employee (`1.55%` vs `1.60%`) and employer (`5.50%` vs `6.70%`). |

## Advanced options (personal & family)

Accessible via the **Advanced options** button:

### Family & dependents

- **Family situation**: applies joint-filing context and family minimums where applicable.
- **Dependent children**: applies the child allowance (national or regional in common regime; family tax credits in Basque Country and Navarre).
- **Children under age 3**: adds the extra allowance per child under 3.
- **Dependent ascendants (`≥ 65` and `≥ 75`)**: adds the corresponding ascendant allowance.

### Age & disability

- **Age bracket**: increases the personal tax-free allowance at age 65 and age 75.
- **Disability**: applies the disability allowance (`33%–64%` or `≥ 65% / reduced mobility`) and the expanded deductible employment expenses for active workers with disabilities (art. 19.2.f LIRPF).

### Territorial & industry options

- **Ceuta & Melilla**: enables the **60% IRPF deduction** by default (art. 68.4 LIRPF) and optionally simulates the **75% employer Social Security rebate** for permanent contracts (RDL 22/2026).
- **Canary Islands (La Palma)**: optionally enables the 60% deduction for La Palma residents (pending national extension for 2027).
- **AT/EP Sector (Employer cost)**: selects the employer-only occupational risk insurance rate (CNAE-2025: `Offices 1.50%`, `Retail/Hospitality 2.00%`, `Industry/Logistics 3.35%`, `Construction/Transport 6.70%`).
