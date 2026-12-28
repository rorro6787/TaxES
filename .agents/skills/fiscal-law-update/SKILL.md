---
name: fiscal-law-update
description: Procedure for updating Spanish fiscal law parameters (IRPF scales, autonómico minimums, Ceuta/Melilla, País Vasco/Navarra foral regimes, Social Security bases/MEI/solidarity, SMI exemption, or INE/AEAT statistics) in TaxES with full legal traceability, tests, docs, and SemVer changelog entries.
---

# TaxES Fiscal Law Update Procedure

Use this skill whenever a Spanish tax law, regional budget, Social Security decree, SMI update, or INE/AEAT salary dataset needs to be incorporated into **TaxES**.

## 1. Choose the Correct Branch & SemVer Level

| Change Scope | Branch Prefix | SemVer Bump |
| :--- | :--- | :--- |
| Full new fiscal year (e.g., 2027 → 2028) or structural tax model overhaul | `major/<slug>` | `X+1.0.0` |
| Approved regional/state IRPF scale update, SS/MEI/SMI decree, or new INE/AEAT stats | `feat/<slug>` | `X.Y+1.0` |
| Erratum in an existing bracket, minimum, rounding, or formula bug | `fix/<slug>` | `X.Y.Z+1` |

Create the branch with `make branch` or `git checkout -b <prefix>/<slug>`.

## 2. Update the Pure Fiscal Engine (`src/fiscal/`)

1. **Parameters & Legal Citations**:
   - Update scales, minimums, caps, and legal source strings in `src/fiscal/data2027.ts` (or the corresponding fiscal year data module).
   - Update salary percentiles, regional averages, or age-band references in `src/fiscal/salaryStats2027.ts`.
   - Include the exact official citation (e.g., BOE law number, RDL, Ley autonómica, Norma Foral, INE EAES/EPA release date).
2. **Calculation Logic**:
   - Update `src/fiscal/engine.ts` and `src/fiscal/types.ts` only if the calculation rules themselves change (e.g., new deduction formula, solidarity tier, or regional rule).
   - Keep `src/fiscal/` strictly pure TypeScript (no React/DOM dependencies).

## 3. Add Regression Tests (`src/fiscal/__tests__/engine.test.ts`)

- Add targeted Vitest assertions verifying:
  - Exact cuota/neto or deduction values for the updated territory/regime.
  - Boundary cases (bracket thresholds, SMI exemption cutoff, SS base maximum, Ceuta/Melilla 60 %, La Palma toggle, foral regimes).
  - Reverse calculation (`neto_a_bruto`) convergence consistency.

## 4. Synchronize User-Facing References & Changelog

1. Update `src/components/FiscalGuide2027.tsx` if the normative summary shown in the **Normativa** tab changed.
2. Update `docs/normativa-fiscal.md` (and `README.md` if top-level highlights changed).
3. Add a concise, legally cited bullet under `## [Unreleased]` in `CHANGELOG.md` (between `## [Unreleased]` and `## [Released]`).

## 5. Run Quality Gates

```bash
make ci
```

If `mkdocs` is installed locally, also verify documentation integrity:

```bash
make docs-build
```
