import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W, WARN } from '../../helpers';

const world: World = {
  id: 'rt-pro',
  emoji: '🧪',
  color: '#ff5470',
  level: 'Experto+',
  title: 'Ingeniería Frontend Pro',
  desc: 'Tooling con pnpm y Vite, testing con Vitest/RTL/MSW, E2E con Playwright, accesibilidad, rendimiento y backoff, seguridad web y CI/CD.',
  lessons: [

    L('tooling-vite', 'Tooling moderno: pnpm, Vite, ESLint, Prettier y aliases', [
      T('<p>Un buen flujo de desarrollo detecta errores antes del <i>push</i>. <b>pnpm</b> instala dependencias rápido y con enlaces estrictos sin duplicar paquetes; <b>Vite</b> sirve ESM instantáneo; <b>ESLint</b> vigila reglas de TypeScript y hooks; <b>Prettier</b> formatea automáticamente; y los <b>path aliases</b> (<code>@/</code>) eliminan rutas relativas infinitas.</p>'),
      C(S`
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
`, 'vite.config.ts', 'ts'),
      M('Herramienta → responsabilidad principal', [
        ['**pnpm**', 'Gestor de paquetes rápido con store global y monorepo workspaces'],
        ['**Vite**', 'Servidor dev ultrarrápido y empaquetador de producción (Rollup)'],
        ['**ESLint**', 'Reglas de calidad estática y reglas de Hooks (`react-hooks`)'],
        ['**Prettier**', 'Formateo consistente de código (espacios, comillas, saltos)'],
        ['`tsc --noEmit`', 'Verificación completa de tipos TypeScript sin generar archivos'],
      ]),
      F('Configura el alias `@` en `vite.config.ts`.', S`
export default defineConfig({
  plugins: [react()],
  [[resolve]]: {
    [[alias]]: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
`, ['paths', 'baseUrl', 'build']),
      Q('¿Por qué `pnpm build` (`vite build`) puede terminar sin errores aunque existan errores de tipos TypeScript?', [
        'Porque Vite elimina automáticamente las líneas con error',
        'Porque Vite usa esbuild para transpilar rápido sin ejecutar chequeo completo de tipos; debes correr `tsc --noEmit` explícitamente',
        'Porque `strict: true` solo funciona en modo desarrollo',
        'Porque Rollup corrige tipos en tiempo de bundle',
      ], 1, 'La transpilación de esbuild ignora anotaciones de tipo para ir rápido; por eso en scripts/CI siempre ponemos `tsc --noEmit && vite build`.'),
    ]),

    L('testing-vitest-rtl', 'Testing con Vitest, React Testing Library y MSW', [
      T('<p>Prueba tus componentes como los usa una persona real, no por sus detalles internos. <b>Vitest</b> ejecuta los tests; <b>React Testing Library (RTL)</b> busca elementos por rol accesible (<code>getByRole</code>, <code>getByLabelText</code>); y <b>MSW (Mock Service Worker)</b> intercepta peticiones <code>fetch</code> a nivel de red para mantener reales tus hooks y Zod.</p>'),
      C(S`
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { TaskPage } from './TaskPage';

const server = setupServer(
  http.get('/api/tasks', () => HttpResponse.json([{ id: '1', title: 'Probar RTL', done: false }])),
);

it('muestra las tareas cargadas desde la API simulada', async () => {
  server.listen();
  render(<TaskPage />);
  expect(await screen.findByText('Probar RTL')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /recargar/i }));
  server.close();
});
`, 'TaskPage.test.tsx'),
      CMP('¿Qué selector en React Testing Library resiste refactors de CSS sin acoplar el test a la implementación?', S`
const btn = container.querySelector('.btn-primary.submit-action');
fireEvent.click(btn!);
`, S`
const btn = screen.getByRole('button', { name: /guardar tarea/i });
await userEvent.click(btn);
`, 'b', 'Buscar por `role` y nombre accesible verifica que el botón sea usable por lectores de pantalla y no se rompe si cambias clases CSS.'),
      O('Ordena las fases de un test siguiendo el patrón AAA (Arrange, Act, Assert).', [
        '// Arrange: configurar MSW y render(<TaskForm />)',
        '// Act: escribir título con userEvent y pulsar Guardar',
        '// Assert: verificar que aparece la nueva tarea en pantalla',
      ]),
      Q('¿Qué ventaja tiene simular la API con MSW frente a hacer `vi.mock("./useTasks")`?', [
        'MSW evita tener que escribir aserciones `expect`',
        'MSW solo funciona si no usas TypeScript',
        'MSW ejecuta tu flujo completo real (hook, fetcher, validación Zod, manejo de errores HTTP) interceptando únicamente la red',
        'MSW despliega un backend real en AWS en cada test',
      ], 2, 'Mockear el custom hook entero oculta bugs en `fetch`, parsing con Zod o estados de error; MSW prueba todo el recorrido cliente.'),
    ]),

    L('e2e-playwright', 'Tests End-to-End con Playwright', [
      T('<p>Los tests unitarios y de integración verifican piezas aisladas; los tests <b>End-to-End (E2E) con Playwright</b> arrancan un navegador real, navegan URLs, rellenan formularios y comprueban los flujos críticos de punta a punta.</p><p>Su superpoder son los <b>locators con auto-espera</b> y aserciones <i>web-first</i> (<code>await expect(locator).toBeVisible()</code>), que reintentan automáticamente sin esperas fijas frágiles.</p>'),
      C(S`
import { expect, test } from '@playwright/test';

test('el usuario crea y completa una tarea', async ({ page }) => {
  await page.goto('/tasks');
  await page.getByLabel('Nueva tarea').fill('Preparar demo');
  await page.getByRole('button', { name: 'Agregar' }).click();

  const item = page.getByText('Preparar demo');
  await expect(item).toBeVisible();
});
`, 'tasks.spec.ts', 'ts'),
      BUG('Este test E2E es innecesariamente lento y propenso a fallos aleatorios (flaky). ¿Qué línea es el anti-patrón?', S`
test('crea tarea y muestra confirmación', async ({ page }) => {
  await page.goto('/tasks');
  await page.getByLabel('Nueva tarea').fill('Lanzar release');
  await page.getByRole('button', { name: 'Agregar' }).click();
  await page.waitForTimeout(3000);
  await expect(page.getByText('Lanzar release')).toBeVisible();
});
`, 5, 'Dormir 3 segundos fijos con `waitForTimeout(3000)` ralentiza la suite y falla si la red tarda 3.1s. `await expect(...).toBeVisible()` ya espera dinámicamente.'),
      SORT('¿Qué probarías con Vitest + RTL y qué reservarías para Playwright E2E?', ['Vitest + RTL 🧪', 'Playwright E2E 🌐'], [
        ['Validación de campos y mensajes de error de `<LoginForm />`', 0],
        ['Flujo completo: login → navegar a `/tasks` → crear tarea → recargar y ver persistencia', 1],
        ['Lógica pura de un `filterReducer` o `formatPrice`', 0],
        ['Comprobar en Chromium y WebKit reales que el checkout completo funciona', 1],
      ]),
      Q('¿Por qué `await expect(page.getByText("Guardado")).toBeVisible()` hace innecesario `waitForTimeout`?', [
        'Porque Playwright reintenta la comprobación automáticamente hasta que aparece el elemento o vence el timeout configurado',
        'Porque desactiva las animaciones de CSS en el sistema operativo',
        'Porque pausa el servidor de Vite durante 5 segundos',
        'Porque ejecuta el test dos veces en paralelo',
      ], 0, 'Las *web-first assertions* hacen polling inteligente y terminan en milisegundos apenas el DOM cumple la condición.'),
    ]),

    L('accesibilidad', 'Accesibilidad web: ARIA, foco y teclado', [
      T('<p>Construir apps accesibles (<b>a11y</b>) permite navegar con teclado y lectores de pantalla, mejora el SEO y hace tus tests con RTL triviales. Recuerda la regla de oro de ARIA: <b>si existe un elemento HTML semántico nativo (<code>&lt;button&gt;</code>, <code>&lt;a&gt;</code>, <code>&lt;label&gt;</code>), úsalo antes que un <code>&lt;div&gt;</code> con roles</b>.</p>'),
      C(S`
import { useEffect, useRef } from 'react';

export function ConfirmDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <h2 id="dialog-title">¿Eliminar tarea?</h2>
      <button ref={cancelRef} type="button" onClick={onClose}>Cancelar</button>
    </div>
  );
}
`, 'ConfirmDialog.tsx'),
      CMP('¿Qué botón es accesible por teclado (Enter/Espacio/Tab) y lectores de pantalla sin código extra?', S`
<button type="button" onClick={onSave}>
  Guardar cambios
</button>
`, S`
<div className="btn" onClick={onSave}>
  Guardar cambios
</div>
`, 'a', 'Un `<button>` nativo incluye foco por Tab, activación con Enter/Espacio y rol semántico automático; un `<div>` es invisible para navegación por teclado salvo que reimplementes todo manualmente.'),
      BUG('Un lector de pantalla anuncia este botón simplemente como "botón" sin explicar qué hace. ¿Qué línea necesita `aria-label`?', S`
export function TaskActions({ onDelete }: { onDelete: () => void }) {
  return (
    <div className="actions">
      <button type="button" onClick={onDelete}>
        <TrashIcon aria-hidden="true" />
      </button>
    </div>
  );
}
`, 4, 'Un botón que solo contiene un icono decorativo (`aria-hidden`) carece de nombre accesible; añade `aria-label="Eliminar tarea"` en el `<button>`.'),
      Q('¿Cuál es la primera regla del estándar WAI-ARIA?', [
        'Añadir `role="button"` a todos los elementos interactivos',
        'No uses ARIA si puedes usar un elemento HTML nativo con la semántica y comportamiento integrados',
        'Poner `tabIndex={0}` en todos los párrafos `<p>`',
        'Ocultar los mensajes de error con `aria-hidden="true"`',
      ], 1, 'El HTML nativo ya trae soporte de teclado, foco y accesibilidad de serie; ARIA solo complementa patrones complejos (modales, tabs, combos).'),
    ]),

    L('rendimiento-red', 'Rendimiento, bundle splitting y reintentos con backoff', [
      T('<p>Optimiza lo que siente el usuario (Core Web Vitals en <b>Lighthouse</b>): divide rutas pesadas con <code>lazy</code>, inspecciona el peso de librerías en el bundle y virtualiza tablas de miles de filas para pintar solo lo visible.</p><p>En la red, si una petición falla por un pico temporal (503 o timeout), aplica <b>backoff exponencial con jitter</b> en lugar de bombardear al servidor sin pausa. Simúlalo aquí:</p>'),
      W('backoff'),
      C(S`
export async function fetchWithRetry(url: string, maxRetries = 3): Promise<Response> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url);
    if (res.ok) return res;
    if (res.status >= 400 && res.status < 500) {
      throw new Error(‵Error cliente ¤{res.status}: no reintentar‵);
    }
    if (attempt === maxRetries) throw new Error(‵Falló tras reintentos: ¤{res.status}‵);

    const delayMs = 300 * 2 ** attempt + Math.random() * 100;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error('Unreachable');
}
`, 'fetchWithRetry.ts', 'ts'),
      SORT('¿Conviene reintentar con backoff exponencial o fallar inmediatamente?', ['Reintentar con backoff 🔁', 'Fallar sin reintentar 🛑'], [
        ['Error HTTP 503 (Servicio temporalmente sobrecargado)', 0],
        ['Error HTTP 400 (JSON de formulario inválido)', 1],
        ['Error HTTP 404 (Recurso inexistente)', 1],
        ['Timeout transitorio de red en una petición `GET`', 0],
      ]),
      Q('Tu pantalla muestra un listado de 20.000 registros y el scroll va a tirones. ¿Qué técnica resuelve el cuello de botella real del DOM?', [
        'Poner `useCallback` en todos los `onClick`',
        'Mover el `fetch` dentro de un `Context`',
        'Virtualizar la lista (ej. `@tanstack/react-virtual`) para renderizar en el DOM solo las ~20 filas visibles en pantalla',
        'Cambiar `interface` por `type` en TypeScript',
      ], 2, '20.000 nodos DOM simultáneos saturan el layout del navegador; la virtualización recicla únicamente los elementos visibles en el viewport.'),
    ]),

    L('seguridad-web', 'Seguridad frontend: XSS, CSP, tokens y CSRF', [
      T('<p>En el navegador el usuario (o un script inyectado) puede ver todo tu código JavaScript. Protege tu frontend entendiendo cuatro pilares:</p><ul><li><b>XSS</b>: React escapa texto en JSX por defecto, pero <code>dangerouslySetInnerHTML</code> sin sanitizar abre la puerta a robo de sesión.</li><li><b>CSP</b>: cabecera HTTP <i>Content-Security-Policy</i> que restringe de dónde se cargan scripts.</li><li><b>Tokens</b>: prefiere cookies <code>HttpOnly; Secure; SameSite</code> frente a guardar JWTs en <code>localStorage</code>.</li><li><b>CSRF</b>: protege mutaciones basadas en cookies usando <code>SameSite=Lax/Strict</code> o tokens anti-CSRF.</li></ul>'),
      C(S`
import DOMPurify from 'dompurify';

// 1) Si necesitas renderizar HTML rico, sanitízalo siempre antes
export function SafeRichText({ dirtyHtml }: { dirtyHtml: string }) {
  const cleanHtml = DOMPurify.sanitize(dirtyHtml);
  return <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
}

// 2) Con cookies HttpOnly envías credenciales sin exponer tokens a JS
export async function postProtected(url: string, body: unknown) {
  return fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
`, 'SafeRichText.tsx'),
      WARN('Todo lo que pongas en variables `import.meta.env.VITE_*` se incrusta en texto plano dentro del bundle final. Nunca guardes claves privadas ni secretos de backend en Vite.'),
      BUG('Este componente abre una vulnerabilidad directa de XSS almacenado. ¿Qué línea permite ejecutar scripts maliciosos?', S`
export function CommentItem({ htmlComment }: { htmlComment: string }) {
  return (
    <article className="comment">
      <div dangerouslySetInnerHTML={{ __html: htmlComment }} />
    </article>
  );
}
`, 4, 'Pasar HTML de usuario directamente a `dangerouslySetInnerHTML` sin sanitizar con una librería como `DOMPurify` permite inyectar etiquetas `<img onerror=...>` o `<script>`.'),
      SORT('¿Dónde manejarías cada dato por seguridad?', ['Cookie HttpOnly / Backend 🔐', 'Estado UI / localStorage 🎨', 'Jamás en el frontend 🚫'], [
        ['Preferencia de idioma o tema claro/oscuro', 1],
        ['Token de sesión / Refresh token', 0],
        ['Clave privada de Stripe o JWT Secret', 2],
        ['Borrador no sensible de filtro de búsqueda', 1],
      ]),
      Q('¿Por qué almacenar un token de sesión JWT en `localStorage` es más vulnerable ante un ataque XSS que una cookie `HttpOnly`?', [
        'Porque `localStorage` borra el token al cerrar la pestaña',
        'Porque cualquier script JS inyectado vía XSS puede leer `localStorage.getItem(...)` y exfiltrar el token, mientras `HttpOnly` es inaccesible desde JavaScript',
        'Porque `localStorage` solo funciona en HTTP sin cifrado',
        'Porque las cookies `HttpOnly` cifran automáticamente el cuerpo JSON',
      ], 1, 'Si un tercero logra ejecutar JS en tu página (incluso desde una dependencia comprometida), `localStorage` queda expuesto por completo.'),
    ]),

    L('cicd-github-actions', 'CI/CD con GitHub Actions y GitHub Pages', [
      T('<p>La <b>Integración y Entrega Continua (CI/CD)</b> asegura que ningún PR rompa tipos, linter, tests o compilación. Con <b>GitHub Actions</b> defines un pipeline declarativo que corre <code>pnpm install --frozen-lockfile</code>, <code>typecheck</code>, <code>lint</code>, <code>test</code>, <code>build</code> y despliega a <b>GitHub Pages</b>.</p>'),
      C(S`
name: CI & Deploy
on:
  push:
    branches: [main]
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build

  deploy:
    if: github.ref == 'refs/heads/main'
    needs: verify
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/deploy-pages@v4
`, 'ci.yml', 'yaml'),
      O('Ordena las compuertas lógicas de un pipeline de CI/CD en GitHub Actions.', [
        '1. Instalar dependencias reproducibles (pnpm install --frozen-lockfile)',
        '2. Comprobar tipos y estilo (typecheck + lint)',
        '3. Ejecutar tests automatizados (Vitest + Playwright)',
        '4. Compilar bundle de producción (vite build)',
        '5. Desplegar artefacto a GitHub Pages',
      ], false),
      BUG('¡Cuidado! Este workflow despliega a producción aunque los tests fallen porque `deploy` corre en paralelo. ¿Qué línea del job `deploy` está mal configurada?', S`
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm test
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm build
`, 6, 'Al job `deploy` le falta `needs: verify`: sin esa dependencia explícita, GitHub Actions ejecuta ambos jobs a la vez y puede publicar código roto.'),
      Q('¿Por qué en CI se utiliza `pnpm install --frozen-lockfile` en lugar de `pnpm install` a secas?', [
        'Para actualizar automáticamente todas las dependencias a su última versión mayor',
        'Para evitar descargar paquetes de red aunque no haya caché',
        'Para garantizar versiones idénticas al `pnpm-lock.yaml` del repositorio y fallar si el lockfile está desactualizado',
        'Para generar automáticamente el archivo `dist/`',
      ], 2, '`--frozen-lockfile` asegura builds 100% reproducibles: lo que pasó en tu máquina usa exactamente los mismos paquetes en el runner de CI.'),
    ]),
  ],
};

export default world;
