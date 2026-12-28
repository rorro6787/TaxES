# Flexible Benefits, Bonus & Per Diems

TaxES models full compensation packages beyond base cash salary, accurately separating items exempt from IRPF, items subject to Social Security, and amounts exceeding statutory caps.

## Flexible compensation modes

Choose the mode globally or **individually per benefit**:

- **Salary sacrifice (`salary_sacrifice`)**: deducted from your gross cash salary and paid in kind, lowering your IRPF taxable base without raising the agreed gross package. Enforces the **30% statutory cap on salary in kind** (art. 26.1 ET) and guarantees cash salary never drops below the **2027 SMI (€18,004)**.
- **Company extra (`company_extra`)**: paid by the employer on top of your base gross salary, increasing your total compensation package.

## 2027 statutory exemption caps

| Benefit | IRPF-Exempt Cap | Subject to Social Security? | Legal Basis |
| :--- | :--- | :---: | :--- |
| **Meal vouchers** | Up to `€11/working day` (default 220 days = `€2,420/yr`) | Yes | Art. 45 RIRPF |
| **Public transit card** | Up to `€1,500/year` | Yes | Art. 46 bis RIRPF |
| **Childcare vouchers (0–3 yrs)** | **100% exempt** (no cap) | Yes | Art. 42.3.b LIRPF |
| **Private health insurance** | `€500/person/year` (`€1,500` with disability) | Yes | Art. 42.3.c LIRPF |
| **Job-related training** | **100% exempt** | **No** | Art. 42.2.a LIRPF |
| **Company shares** | Up to `€12,000/year` (3-year holding period) | Yes | Art. 42.3.f LIRPF |

!!! note "Amounts above the exempt cap"
    If you enter an amount above the statutory limit (e.g. `€2,000` for public transit), TaxES exempts the first `€1,500` and automatically taxes the excess (`€500`) at your marginal IRPF rate.

## Bonuses & variable pay

These items are always added on top of base salary:

- **Annual bonus / commissions**: taxed and subject to Social Security. Enabling **Multi-year bonus (> 2 years)** applies the **30% IRPF reduction** for irregular income (art. 18.2 LIRPF, max base `€300,000`).
- **Remote work allowance**: subject to IRPF and Social Security.
- **Gifts, Christmas hamper & gift cards**: subject to IRPF and Social Security, with a toggle for whether the employer covers the tax withholding on account.

## Per diems & mileage (art. 9 RIRPF)

Exempt from both **IRPF** and **Social Security** up to statutory limits:

- **Personal vehicle mileage**: up to `€0.26/km` (Order HFP/792/2023).
- **Per diem without overnight stay**: up to `€26.67/day` in Spain (`€48.08/day` abroad).
- **Per diem with overnight stay**: up to `€53.34/day` in Spain (`€91.35/day` abroad).

Any excess paid above these thresholds is automatically taxed and subject to Social Security.
