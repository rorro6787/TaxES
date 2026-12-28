---
name: release-versioning
description: Procedure for branching, maintaining CHANGELOG.md, previewing release stamps, and publishing automated SemVer releases in TaxES via GitHub Actions.
---

# TaxES Release & Versioning Workflow

TaxES uses `version.txt` as its single source of truth and automates SemVer tagging and GitHub Releases via `.github/workflows/release.yml` and `scripts/release_stamp.cjs`.

## 1. Branch Naming → Automatic Bump

When a Pull Request is merged into `main`, `.github/workflows/release.yml` inspects the source branch name:

- `major/*` or `major-*` → **major** (`X+1.0.0`)
- `fix/*`, `fix-*`, `patch/*`, `patch-*`, `hotfix/*`, `hotfix-*` → **patch** (`X.Y.Z+1`)
- Any other branch (e.g., `feat/*`) → **minor** (`X.Y+1.0`)

Use `make branch` to create branches interactively with the right prefix.

## 2. Maintaining `CHANGELOG.md`

- Always place new entries under `## [Unreleased]` and **above** `## [Released]`.
- Group items with standard Keep a Changelog headings: `### Added`, `### Changed`, `### Fixed`, `### Removed`.
- **Never** manually create a `## [X.Y.Z]` heading or manually edit `version.txt` / `package.json` `"version"` for a release — `scripts/release_stamp.cjs` performs that atomically on merge.

## 3. Previewing a Release Locally

Before merging a PR, verify the next version without modifying any files:

```bash
make release-dry-run BUMP=major   # or minor / patch
```

## 4. What Happens on Merge to `main`

1. `.github/workflows/release.yml` generates a GitHub App token (`RELEASE_APP_ID` + `RELEASE_APP_PRIVATE_KEY`).
2. Runs `node scripts/release_stamp.cjs --bump <type> --author @<pr-author>`, updating `version.txt`, `CHANGELOG.md`, and `package.json`.
3. Commits with `[skip ci]`, tags `vX.Y.Z`, pushes to `main`, and creates a GitHub Release using the stamped section from `CHANGELOG.md`.
4. A manual release can also be triggered via **GitHub Actions → Release Stamp → Run workflow**.
