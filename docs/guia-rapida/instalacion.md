# Instalación y Despliegue

TaxES es una aplicación web estática (SPA) construida con **React 19, TypeScript 5.8, Vite 6 y Tailwind CSS v4**, sin dependencias de servidor en tiempo de ejecución.

## Requisitos previos

- **Node.js** `>= 22`
- **npm** (incluido con Node.js)
- Opcional para previsualizar esta documentación localmente: **Python 3.11+** y `mkdocs-material`

## Ejecución en local

=== "Makefile (recomendado)"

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

El servidor de desarrollo se abrirá en `http://localhost:5173`.

## Verificación de calidad y tests

Antes de abrir una Pull Request ejecuta la puerta de calidad completa:

```bash
make ci
```

Equivale a ejecutar en orden:

1. `npm run typecheck` — comprobación estricta de tipos TypeScript (`tsc -b --noEmit`).
2. `npm run test` — suite de tests unitarios con **Vitest** (motor fiscal, regímenes especiales y utilidades de UI).
3. `npm run build` — compilación de producción en `dist/`.

## Previsualizar esta documentación

```bash
make docs-install
make docs-serve
```

Para comprobar que no existen enlaces rotos ni errores de formato (mismo chequeo que ejecuta GitHub Actions):

```bash
make docs-build
```

## Despliegue en producción

### Vercel

El repositorio incluye `vercel.json` preconfigurado para Vite:

```bash
npx vercel --prod
```

O importa directamente `rorro6787/TaxES` en el panel de Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).

### GitHub Pages

Cada `push` a `main` dispara automáticamente el workflow [`.github/workflows/deploy.yml`](https://github.com/rorro6787/TaxES/blob/main/.github/workflows/deploy.yml), que compila el proyecto con Node 22 y publica el contenido de `dist/` en GitHub Pages.
