# Versioning & Releases

TaxES follows **Semantic Versioning (SemVer 2.0.0)** automated via GitHub Actions so every legislative update, feature addition, or calculation fix is tracked in an immutable release and public changelog.

## SemVer policy for tax law & product changes

| Bump Level | Branch Prefix | When to Use in TaxES | Examples |
| :--- | :--- | :--- | :--- |
| **MAJOR** (`X.0.0`) | `major/*` | New fiscal year migration (e.g. 2028), structural tax reform, or breaking engine change. | `major/v1-release`, `major/tax-year-2028` |
| **MINOR** (`X.Y.0`) | `feat/*` *(default)* | Enacted regional/national IRPF scale updates, SS/SMI decrees, new INE/AEAT statistics, new benefits, or UX features. | `feat/irpf-valencia-2027`, `feat/ine-eaes-2025` |
| **PATCH** (`X.Y.Z`) | `fix/*`, `patch/*`, `hotfix/*` | Fiscal calculation bugfixes, bracket/minimum errata, UI fixes, or documentation fixes. | `fix/canarias-child-minimum` |

## Single source of truth

- [`version.txt`](https://github.com/rorro6787/TaxES/blob/main/version.txt) is the single source of truth for the current version (`X.Y.Z`).
- **Never manually edit** `version.txt` or `package.json` `"version"` to cut a release.
- When a Pull Request is merged into `main`, [`.github/workflows/release.yml`](https://github.com/rorro6787/TaxES/blob/main/.github/workflows/release.yml):
  1. Infers the bump level (`major`, `minor`, or `patch`) from the PR source branch prefix.
  2. Runs `node scripts/release_stamp.cjs` to move `## [Unreleased]` entries in `CHANGELOG.md` into `## [X.Y.Z] — YYYY-MM-DD (@author)` and update `version.txt` and `package.json`.
  3. Commits with `[skip ci]`, tags `vX.Y.Z`, pushes to `main`, and publishes the **GitHub Release**.
  4. Once `Release Stamp` succeeds, [`.github/workflows/deploy.yml`](https://github.com/rorro6787/TaxES/blob/main/.github/workflows/deploy.yml) automatically redeploys both the web app (`/`) and these docs (`/docs/`) with the stamped version.

## Recommended workflow

```bash
# 1. Create a branch with the right semantic prefix
make branch

# 2. Implement changes + tests and document them in CHANGELOG.md under ## [Unreleased]
# 3. Run the full local quality gate before opening a PR
make ci
make docs-build

# 4. (Optional) Preview the next version without modifying files
make release-dry-run BUMP=minor
```

## GitHub repository secrets

`.github/workflows/release.yml` uses a dedicated GitHub App (`Contents: Read and write`, added to the `Protect main` bypass list) via two repository secrets:

- `RELEASE_APP_ID`
- `RELEASE_APP_PRIVATE_KEY`

Manual releases can also be triggered from **Actions → Release Stamp → Run workflow**.
