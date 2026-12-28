---
name: usability-docs
description: Procedure for updating, structuring, and validating the Material for MkDocs usability documentation (mkdocs.yml, docs/, docs/hooks.py) in TaxES.
---

# TaxES Usability Documentation Workflow

TaxES maintains a Material for MkDocs documentation site (`mkdocs.yml` + `docs/`) focused on end-user usability, Spanish fiscal transparency, and release traceability.

## 1. Structure Overview

- `mkdocs.yml`: Site navigation, Material theme, Spanish search, Mermaid support, and `docs/hooks.py` hook.
- `docs/hooks.py`: Dynamically injects `{{ taxes_version }}` (from `version.txt`), `{{ taxes_fiscal_year }}`, `{{ taxes_territories_count }}`, and `{{ taxes_changelog }}` (from `CHANGELOG.md`).
- `docs/index.md`: Landing page with hero banner, dynamic version badges, feature cards, and territory table.
- `docs/guia-rapida/`: Onboarding (`inicio-rapido.md`) and local setup/deploy (`instalacion.md`).
- `docs/guia-uso/`: Detailed usability guides (`configuracion-basica.md`, `retribucion-flexible.md`, `pestanas-y-analisis.md`).
- `docs/normativa-fiscal.md`: Legal reference for the current fiscal year.
- `docs/versionado-y-releases.md`: SemVer policy for tax law changes and GitHub Actions flow.
- `docs/changelog.md`: Auto-synced changelog page (do not edit release entries here; edit root `CHANGELOG.md`).

## 2. Keeping Docs in Sync (Bilingual ES / EN)

- TaxES docs use `mkdocs-static-i18n` (`docs_structure: suffix`): every Spanish page (`<page>.md`) has an English counterpart (`<page>.en.md`) powering the Material header language switcher (`Español` ↔ `English`).
- Write Spanish pages matching the UI labels in `src/components/`, and keep the corresponding `.en.md` file updated in the same PR.
- Never hardcode the package version in prose; use `{{ taxes_version }}` so `docs/hooks.py` keeps it synchronized automatically.
- Whenever adding a new page under `docs/`, register it in `nav:` and `nav_translations:` inside `mkdocs.yml`.

## 3. Local Preview & Strict Validation

```bash
make docs-install   # One-time install of mkdocs-material
make docs-serve     # Live reload at http://127.0.0.1:8000
make docs-build     # Strict validation (same gate as .github/workflows/docs.yml)
```

Every PR targeting `main` automatically validates `mkdocs build --strict` via `.github/workflows/docs.yml`.
