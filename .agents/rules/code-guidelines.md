---
trigger: always_on
---

# TaxES — Architecture, Fiscal Accuracy & Development Rules

> This file is read automatically by Antigravity and AI assistants on every session from the repository root.
> It defines the architecture, non-negotiable fiscal accuracy principles, versioning workflow, and quality gates for **TaxES**.

## 1. Repository Overview

**TaxES** is a standalone client-side React + TypeScript web application for Spanish payroll and tax simulation across all **17 Autonomous Communities, Ceuta, and Melilla** (2027 fiscal year).

| Area | Path | Role |
| :--- | :--- | :--- |
| **Fiscal Engine** | `src/fiscal/` | Pure TypeScript tax & Social Security calculation engine (`engine.ts`, `data2027.ts`, `salaryStats2027.ts`, `types.ts`, `__tests__/engine.test.ts`). |
| **UI Components** | `src/components/` | Interactive React 19 + Tailwind CSS v4 panels, charts, tooltips, modals, and drawers. |
| **Utilities** | `src/utils/` | Formatting (`format.ts`), native page zoom (`pageZoom.ts`), dark mode (`theme.ts`), browser ES/EN translation (`browserTranslate.ts`). |
| **Usability Docs** | `docs/`, `mkdocs.yml` | Material for MkDocs user documentation synchronized with `version.txt` and `CHANGELOG.md` via `docs/hooks.py`. |
| **Release & CI** | `.github/workflows/`, `scripts/release_stamp.cjs`, `Makefile` | Automated SemVer release stamping, GitHub Releases, CI tests/build, docs validation, and GitHub Pages deploy. |

---

## 2. Non-Negotiable Architectural & Fiscal Rules

### Rule 1: Pure Fiscal Engine (`src/fiscal/`)
- **All tax, Social Security, flexible compensation, and percentile logic MUST live in `src/fiscal/`** as pure, deterministic TypeScript functions with zero React or DOM imports.
- UI components in `src/components/` and `src/App.tsx` must consume the typed outputs of `calculatePayroll()` and `compareAllRegions()` without duplicating tax math in JSX.

### Rule 2: Legal Traceability & Regression Tests
- Every change to fiscal scales, personal/family minimums, Social Security bases/rates, MEI, solidarity quota, SMI exemption, or INE/AEAT statistics **MUST cite the official legal/statistical source** (BOE, regional law, Norma Foral, RDL, INE, AEAT) in `src/fiscal/data2027.ts` or `src/fiscal/salaryStats2027.ts`.
- Every fiscal change **MUST include or update unit tests** in `src/fiscal/__tests__/engine.test.ts` covering the affected regime/bracket/edge case.
- Keep the in-app guide (`src/components/FiscalGuide2027.tsx`) and `docs/normativa-fiscal.md` aligned with the engine.

### Rule 3: Usability & Accessibility Continuity
- Preserve desktop split-scroll behavior, responsive mobile layout, native page zoom (`pageZoom.ts`), light/dark theme support (`theme.ts`), and ES/EN browser translation (`browserTranslate.ts`) across all UI changes.
- Avoid overflowing labels or clipped tooltips; reuse `TruncateTooltip` and `formatEUR`/`formatPct` helpers.

### Rule 4: Usability Documentation & README Synchronization
- Whenever user-facing features, tabs, benefits, fiscal rules, or workflows are added or modified, update the corresponding pages in `docs/` and keep `README.md` (badges, Live App URL `https://rorro6787.github.io/TaxES/`, Live Docs URL `https://rorro6787.github.io/TaxES/docs/`, capabilities, and Makefile commands) aligned in the same PR.
- Verify MkDocs strict build with `make docs-build` (when MkDocs is available locally); `.github/workflows/docs.yml` validates it on every PR and `.github/workflows/deploy.yml` publishes both the SPA (`/`) and MkDocs site (`/docs/`) to GitHub Pages on push to `main`.

---

## 3. Versioning, Branching & Changelog Rules

1. **Single Source of Truth**: `version.txt` tracks the current SemVer version (`X.Y.Z`, no `-SNAPSHOT` suffixes).
2. **Never Edit Versions Manually**: Never manually edit `version.txt` or `package.json` `"version"` to cut a release. Always rely on `.github/workflows/release.yml` (or `make release-dry-run` / `make release-stamp`).
3. **Changelog Maintenance**: Every feature, legal update, fix, or breaking change MUST be recorded under `## [Unreleased]` in `CHANGELOG.md` (strictly between `## [Unreleased]` and `## [Released]`).
4. **Conventional Commits**: Use `feat(scope):`, `fix(scope):`, `docs(scope):`, `chore(scope):`, `refactor(scope):`.
5. **Branch Prefix → SemVer Bump (Fiscal & Product Policy)**:
   - `major/*` → **Major** (`X.0.0`): New fiscal year migration (e.g., 2028), structural tax reform, or breaking engine/API change.
   - `feat/*` *(default)* → **Minor** (`X.Y.0`): Approved regional/state tax scale updates, SS/SMI legislative updates, INE/AEAT statistics updates, new benefits, or UX features.
   - `fix/*`, `patch/*`, `hotfix/*` → **Patch** (`X.Y.Z`): Fiscal calculation bugfixes, bracket/minimum errata, UI bugfixes, or documentation fixes.

---

## 4. Mandatory Quality Gate

Before finishing any task or opening a pull request, **you MUST run `make ci`**:

```bash
make ci
```

What `make ci` verifies:
- `npm run lint` (`eslint src --max-warnings 0`) + `npm run format:check` (Prettier)
- `npm run typecheck` (`tsc -b --noEmit`)
- `npm run test` (`vitest run`)
- `npm run build` (`tsc -b && vite build`)

Never consider a task complete if `make ci` fails.

---

## 5. Makefile Quick Reference

```bash
make help               # List all available targets
make install            # Install dependencies via npm ci
make dev                # Start Vite dev server
make typecheck          # Run TypeScript typecheck
make test               # Run Vitest unit test suite
make build              # Build production SPA into dist/
make ci                 # Run full CI gate (typecheck + test + build)
make version            # Show current version from version.txt
make branch             # Interactively create a version-prefixed branch
make release-dry-run    # Preview release stamp without modifying files
make docs-serve         # Preview Material for MkDocs site locally
make docs-build         # Validate MkDocs build in strict mode
```
