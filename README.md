# DevQuest 🎮

Plataforma visual y lúdica para aprender **Swift**, **Kotlin & Android** y **React + TypeScript**, de básico a avanzado (modo oscuro, XP, rachas, logros, Modo Jefe, diagramas animados y simuladores).

Stack: Vite + React 19 + TypeScript + pnpm. Sin ejecución de código: solo dinámicas (quizzes, completar código, ordenar, relacionar, clasificar, caza de bugs, code review, checklists).

## Desarrollo

```bash
pnpm install
pnpm dev          # servidor local
pnpm lint
pnpm typecheck
pnpm test         # valida el contenido de todos los cursos + render de todas las lecciones
pnpm build        # genera dist/
```

Requiere Node 20+ y pnpm 10 (`corepack enable`).

## Estructura

- `src/courses/<curso>/` — contenido como datos tipados (mundos → lecciones → bloques) y diagramas de arquitectura.
- `src/components/` — bloques interactivos, simuladores (`widgets/`) y layout.
- `src/lib/store.ts` — progreso, XP, racha y logros (localStorage `devquest.v1`).
- `legacy/swift/` — versión original en HTML puro (referencia).

## Añadir un curso

1. Crea `src/courses/<id>/` con `index.ts` (exporta un `Course`), `arch.ts` y `worlds/`.
2. Regístralo en `src/courses/index.ts`. El test `tests/content.test.ts` valida su estructura.

## Despliegue (GitHub Pages)

`.github/workflows/ci-deploy.yml` ejecuta lint, tipos, tests y build en cada push/PR, y despliega en Pages al hacer push a `main`.

1. Crea el repositorio en GitHub y haz push de `main`.
2. En **Settings → Pages → Build and deployment → Source**, elige **GitHub Actions**.
# learningCodePlatform
