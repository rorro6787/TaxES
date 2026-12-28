# Installation & Deployment

TaxES is a standalone static web application (SPA) built with **React 19, TypeScript 5.8, Vite 6, and Tailwind CSS v4**, with zero runtime backend dependencies.

## Prerequisites

- **Node.js** `>= 22`
- **npm** (bundled with Node.js)
- Optional for local documentation preview: **Python 3.11+** and `mkdocs-material`

## Local development

=== "Makefile (recommended)"

    ```bash
    git clone https://github.com/rorro6787/TaxES.git
    cd TaxES
    make install
    make dev
    ```

=== "npm"

    ```bash
    git clone https://github.com/rorro6787/TaxES.git
    cd TaxES
    npm ci
    npm run dev
    ```

The development server runs at `http://localhost:5173`.

## Quality gate & tests

Before opening a Pull Request, run the full CI gate:

```bash
make ci
```

This runs in sequence:

1. `npm run typecheck` — strict TypeScript check (`tsc -b --noEmit`).
2. `npm run test` — **Vitest** unit test suite (fiscal engine, regional regimes, and UI utilities).
3. `npm run build` — production bundle into `dist/`.

## Local documentation preview

```bash
make docs-install
make docs-serve
```

To run the same strict validation executed by GitHub Actions:

```bash
make docs-build
```

## Production deployment

### GitHub Pages

Every push to `main` (and every completed `Release Stamp`) automatically runs [`.github/workflows/deploy.yml`](https://github.com/rorro6787/TaxES/blob/main/.github/workflows/deploy.yml), publishing both the web app at `https://rorro6787.github.io/TaxES/` and this documentation at `https://rorro6787.github.io/TaxES/docs/`.

### Vercel

The repository includes a preconfigured `vercel.json` for Vite:

```bash
npx vercel --prod
```

Or import `rorro6787/TaxES` directly in the Vercel dashboard (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
