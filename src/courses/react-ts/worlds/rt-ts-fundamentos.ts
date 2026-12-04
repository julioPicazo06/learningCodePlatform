import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, TIP, W } from '../../helpers';

const world: World = {
  id: 'rt-ts-fundamentos',
  emoji: '🧱',
  color: '#3ddc97',
  level: 'Básico',
  title: 'Cimientos TypeScript',
  desc: 'Tipos básicos, inferencia, strict mode, interfaces vs types, narrowing, funciones, genéricos, utility types y fetch tipado.',
  lessons: [

    L('ts-tipos-strict', 'Tipos básicos, inferencia y strict mode', [
      T('<p><b>TypeScript</b> añade un sistema de tipos estáticos encima de JavaScript para cazar errores antes de abrir el navegador. Los primitivos son <code>string</code>, <code>number</code> y <code>boolean</code>, junto con arrays (<code>string[]</code>) y tuplas.</p><p>No hace falta anotar todo: TypeScript <b>infiere</b> tipos automáticamente y, cuando activas <code>"strict": true</code> en <code>tsconfig.json</code>, te protege contra <code>null</code>, <code>undefined</code> y el temido <code>any</code> implícito.</p>'),
      C(S`
const appName = 'TareasPro';           // inferido como literal 'TareasPro'
let count = 0;                         // inferido como number
const tags: string[] = ['react', 'ts'];

// any apaga el compilador; unknown te obliga a comprobar antes de usar
let rawInput: unknown = JSON.parse('{"ok":true}');
if (typeof rawInput === 'object' && rawInput !== null) {
  console.log('Objeto válido');
}

// Con strictNullChecks: null/undefined deben declararse explícitamente
let activeUser: string | null = null;
activeUser = 'Ada';
`, 'Basics.ts', 'ts'),
      C(S`
{
  "compilerOptions": {
    "target": "ES2022",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true
  }
}
`, 'tsconfig.json', 'json'),
      TIP('Activa siempre `"strict": true` y `"noUncheckedIndexedAccess": true`: al leer `items[0]` de un array, TS te avisará de que puede ser `undefined` (`T | undefined`).'),
      Q('¿Qué activa `"strictNullChecks": true` (incluido dentro de `"strict": true`)?', [
        'Convierte automáticamente cualquier `null` en `""`',
        'Impide asignar `null` o `undefined` a un tipo como `string` salvo que lo declares explícitamente',
        'Elimina los errores en tiempo de ejecución del navegador',
        'Obliga a anotar todas las variables sin usar inferencia',
      ], 1, 'Con `strictNullChecks`, `null` y `undefined` son tipos separados; si una variable puede faltar debes escribir `string | null` o `string | undefined`.'),
      F('Declara un estado seguro con `unknown` y una lista tipada de IDs.', S`
const ids: [[number[]]] = [1, 2, 3];
const payload: [[unknown]] = getExternalData();
let selectedId: string | [[null]] = null;
`, ['any', 'number', 'void']),
      SORT('Con `"strict": true`, ¿qué líneas compilan y cuáles fallan?', ['Compila ✅', 'Error de TS ❌'], [
        ['`const n: number = null;`', 1],
        ['`const title = "Hola";`', 0],
        ['`let data: unknown = 42;`', 0],
        ['`function log(x) { return x; }` (sin tipo en `x`)', 1],
        ['`const user: string | undefined = undefined;`', 0],
      ]),
    ]),

    L('ts-interfaces-types', 'interface vs type: modelando objetos', [
      T('<p>Para describir la forma de tus datos tienes dos herramientas: <code>interface</code> y <code>type</code>. Ambas soportan propiedades opcionales (<code>?</code>) e inmutables (<code>readonly</code>), pero cada una brilla en un terreno:</p><ul><li><code>interface</code>: ideal para contratos de objetos, props y extensión limpia con <code>extends</code>.</li><li><code>type</code>: imprescindible para uniones (<code>"admin" | "guest"</code>), tuplas y alias de primitivos o funciones.</li></ul>'),
      C(S`
type TaskId = string;
type TaskStatus = 'todo' | 'doing' | 'done';

interface BaseEntity {
  readonly id: TaskId;
  createdAt: string;
}

interface Task extends BaseEntity {
  title: string;
  status: TaskStatus;
  notes?: string; // string | undefined
}

type TaskSummary = {
  id: TaskId;
  title: string;
};
`, 'Models.ts', 'ts'),
      CMP('¿Cuál define mejor un modelo inmutable de tarea sin propiedades mágicas sueltas?', S`
interface Task {
  id: any;
  title: string;
  done: boolean;
}
function rename(t: Task, title: string) {
  t.id = Math.random(); // muta el ID sin querer
  t.title = title;
}
`, S`
interface Task {
  readonly id: string;
  title: string;
  done: boolean;
}
function rename(t: Task, title: string): Task {
  return { ...t, title };
}
`, 'b', '`readonly id` protege el identificador contra mutaciones accidentales y devolver un nuevo objeto encaja con la inmutabilidad de React.'),
      M('Sintaxis TypeScript → para qué sirve', [
        ['`readonly id: string`', 'Impide reasignar la propiedad tras crear el objeto'],
        ['`notes?: string`', 'Hace que la propiedad sea opcional'],
        ['`interface B extends A`', 'Hereda propiedades de otra interfaz'],
        ['`type Role = "user" | "admin"`', 'Modela una unión de valores permitidos'],
      ]),
      Q('¿Cuándo estás obligado a usar `type` en lugar de `interface`?', [
        'Cuando el objeto tiene más de cinco propiedades',
        'Cuando necesitas un alias para una unión como `string | number` o una tupla',
        'Cuando vas a exportar el tipo a otro archivo `.tsx`',
        'Siempre que uses propiedades opcionales `?`',
      ], 1, '`interface` solo describe formas de objeto/clase; las uniones, tuplas y alias primitivos requieren `type`.'),
    ]),

    L('ts-uniones-narrowing', 'Uniones y type narrowing', [
      T('<p>Un <b>tipo unión</b> (<code>A | B</code>) permite que un valor pertenezca a varios tipos posibles, y con <b>literales</b> restringes valores exactos (<code>"light" | "dark"</code>). Mientras sea unión, solo puedes usar lo que ambos tipos comparten hasta que hagas <b>narrowing</b> (estrechamiento) con <code>typeof</code>, <code>in</code>, <code>===</code> o <code>Array.isArray</code>.</p><p>Prueba distintas comprobaciones en el simulador de narrowing:</p>'),
      W('narrowing'),
      C(S`
type SearchInput = string | number | string[];

function normalizeQuery(input: SearchInput): string {
  if (typeof input === 'string') {
    return input.trim().toLowerCase();
  }
  if (Array.isArray(input)) {
    return input.join(' ');
  }
  return input.toFixed(0); // aquí TS ya sabe que input es number
}

type ApiSuccess = { ok: true; data: string[] };
type ApiFailure = { ok: false; error: string };

function readResult(res: ApiSuccess | ApiFailure): string {
  return 'error' in res ? res.error : res.data.join(', ');
}
`, 'Narrowing.ts', 'ts'),
      BUG('Este código falla al compilar porque falta hacer narrowing. ¿Qué línea rompe?', S`
function formatPrice(price: number | string): string {
  return price.toFixed(2);
}
`, 2, '`toFixed` solo existe en `number`, no en `string`. Debes comprobar `typeof price === "number"` antes de llamarlo.'),
      F('Completa el narrowing con `typeof` y el operador `in`.', S`
type Input = string | { label: string };

function getLabel(val: Input): string {
  if ([[typeof]] val === 'string') return val;
  if ('label' [[in]] val) return val.label;
  return '';
}
`, ['instanceof', 'is', 'keyof']),
      Q('Después de `if (typeof value === "string") { return; }`, si `value` era `string | number | boolean`, ¿qué tipo tiene en la línea siguiente?', [
        '`number | boolean`',
        '`string | number | boolean`',
        '`never`',
        '`unknown`',
      ], 0, 'Al salir con `return` en la rama de `string`, TypeScript descarta `string` del flujo restante (control-flow narrowing).'),
    ]),

    L('ts-funciones', 'Funciones, callbacks y tipos de retorno', [
      T('<p>Las funciones tipan sus parámetros y su retorno. Si no devuelven nada útil usan <code>void</code>; si <b>nunca terminan normalmente</b> (lanzan error o bucle infinito) usan <code>never</code>. También puedes tipar callbacks de eventos y sobrecargas cuando una función cambia de retorno según la entrada.</p>'),
      C(S`
type OnTaskSelect = (id: string, doubleClick?: boolean) => void;

function formatBadge(count: number, prefix = 'Total'): string {
  return ‵¤{prefix}: ¤{count}‵;
}

function notifySelection(id: string, onSelect: OnTaskSelect): void {
  onSelect(id);
}

function fail(message: string): never {
  throw new Error(message);
}
`, 'Functions.ts', 'ts'),
      O('Ordena las líneas para formar una función que filtra y transforma elementos con un callback tipado.', [
        'function mapNames(',
        '  users: Array<{ name: string; active: boolean }>,',
        '  format: (name: string) => string',
        '): string[] {',
        '  return users.filter((u) => u.active).map((u) => format(u.name));',
        '}',
      ]),
      BUG('Hay un error de sintaxis/regla en la firma de esta función. ¿Qué línea lo provoca?', S`
function buildLabel(
  prefix?: string,
  title: string
): string {
  return ‵¤{prefix ?? 'Item'}: ¤{title}‵;
}
`, 2, 'En TypeScript un parámetro opcional (`?`) no puede ir antes de un parámetro obligatorio (`title: string`), salvo que tenga valor por defecto o vaya al final.'),
      Q('¿Cuál es la diferencia real entre `void` y `never` como tipo de retorno?', [
        'Son alias idénticos',
        '`void` indica que devuelve `undefined` implícitamente; `never` indica que siempre lanza error en compile-time',
        '`never` solo existe en arrays vacíos',
        '`void` termina sin devolver valor útil; `never` indica que la función nunca retorna (p. ej. siempre hace `throw`)',
      ], 3, 'Una función `void` sí finaliza su ejecución; una `never` interrumpe el flujo (lanza excepción o nunca acaba).'),
    ]),

    L('ts-genericos', 'Genéricos: reutilización con tipos intactos', [
      T('<p>Los <b>genéricos</b> (<code>&lt;T&gt;</code>) son como parámetros de función, pero para tipos. Te permiten escribir listas, wrappers de API o hooks reutilizables conservando el tipo exacto de entrada sin caer en <code>any</code>. Con <code>extends</code> impones un mínimo obligatorio al tipo recibido.</p>'),
      C(S`
interface ApiResponse<T> {
  data: T;
  status: number;
}

function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}

const n = firstItem([10, 20, 30]);      // number | undefined
const task = findById([{ id: '1', title: 'Test' }], '1');
`, 'Generics.ts', 'ts'),
      F('Completa el genérico con restricción y su tipo de retorno.', S`
function getKey<[[T]] [[extends]] { id: string }>(entity: T): string {
  return entity.id;
}
`, ['K', 'implements', 'typeof']),
      CMP('¿Qué versión mantiene el autocompletado y seguridad de tipos al envolver una respuesta?', S`
function wrapData<T>(value: T): { ok: true; value: T } {
  return { ok: true, value };
}
const wrapped = wrapData({ name: 'Ada' });
// wrapped.value.name es string
`, S`
function wrapData(value: any): { ok: true; value: any } {
  return { ok: true, value };
}
const wrapped = wrapData({ name: 'Ada' });
// wrapped.value.loQueSea no da error 😱
`, 'a', 'Con `<T>`, TypeScript recuerda la forma exacta de `{ name: string }` al salir de la función; `any` destruye esa información.'),
      Q('En `function pluck<T, K extends keyof T>(obj: T, key: K): T[K]`, ¿qué garantiza `K extends keyof T`?', [
        'Que `key` puede ser cualquier string libre',
        'Que `key` debe ser obligatoriamente una clave válida existente en `T`',
        'Que `T` debe ser un array de strings',
        'Que `obj` se vuelve inmutable',
      ], 1, '`keyof T` produce la unión de claves de `T`, así que el compilador rechaza cualquier propiedad que no exista en `obj`.'),
    ]),

    L('ts-utility-types', 'Utility Types imprescindibles', [
      T('<p>En lugar de duplicar interfaces para formularios de creación o edición, TypeScript incluye <b>Utility Types</b> que transforman tipos existentes: <code>Partial&lt;T&gt;</code>, <code>Pick&lt;T, K&gt;</code>, <code>Omit&lt;T, K&gt;</code>, <code>Record&lt;K, V&gt;</code> y <code>ReturnType&lt;F&gt;</code>.</p>'),
      C(S`
interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: 'low' | 'high';
}

type NewTaskDto = Omit<Task, 'id'>;
type TaskPatch = Partial<Pick<Task, 'title' | 'done'>>;
type TasksByStatus = Record<'todo' | 'done', Task[]>;

function createConfig() {
  return { retries: 3, timeoutMs: 5000 };
}
type AppConfig = ReturnType<typeof createConfig>;
`, 'Utilities.ts', 'ts'),
      M('Utility Type → transformación que aplica', [
        ['`Partial<T>`', 'Vuelve opcionales todas las propiedades de `T`'],
        ['`Pick<T, K>`', 'Crea un subtipo conservando solo las claves `K`'],
        ['`Omit<T, K>`', 'Crea un subtipo eliminando las claves `K`'],
        ['`Record<K, V>`', 'Construye un objeto diccionario con claves `K` y valores `V`'],
        ['`ReturnType<F>`', 'Extrae el tipo que devuelve la función `F`'],
      ]),
      F('Crea un DTO para editar solo `title` o `done` opcionalmente, y un mapa por prioridad.', S`
type UpdateTask = [[Partial]]<[[Pick]]<Task, 'title' | 'done'>>;
type PriorityLabels = [[Record]]<'low' | 'high', string>;
`, ['Required', 'Omit', 'Readonly']),
      Q('Si `interface User { id: string; email: string; passwordHash: string }`, ¿qué contiene `Omit<User, "passwordHash">`?', [
        'Solo `{ passwordHash: string }`',
        'Un tipo vacío `{}`',
        '`{ id: string; email: string }`',
        'Un error porque no puedes omitir strings',
      ], 2, '`Omit<T, K>` excluye las propiedades indicadas y conserva el resto intacto: ideal para respuestas públicas sin datos sensibles.'),
    ]),

    L('ts-async-fetch', 'Promise, async/await y tipado de fetch', [
      T('<p>Una función <code>async</code> siempre devuelve una <code>Promise&lt;T&gt;</code>. Al consumir APIs con <code>fetch</code> recuerda dos trampas clásicas: <code>fetch</code> no rechaza en HTTP 404/500 (comprueba <code>res.ok</code>) y <code>res.json()</code> devuelve <code>any</code>.</p><p>Cuando dos peticiones no dependen entre sí, lánzalas en paralelo con <code>Promise.all</code>. Compara ambos modos en el simulador:</p>'),
      W('async'),
      C(S`
interface Task {
  id: string;
  title: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(‵HTTP ¤{res.status} en ¤{url}‵);
  }
  return (await res.json()) as T; // en producción validaremos con Zod 😉
}

async function loadDashboard() {
  const [tasks, profile] = await Promise.all([
    fetchJson<Task[]>('/api/tasks'),
    fetchJson<{ name: string }>('/api/me'),
  ]);
  return { tasks, profile };
}
`, 'FetchTyped.ts', 'ts'),
      BUG('El desarrollador olvidó esperar una promesa y ahora falla el acceso a propiedades. ¿Qué línea tiene el olvido?', S`
async function loadTasksCount(): Promise<number> {
  const res = fetch('/api/tasks');
  if (!res.ok) throw new Error('Network error');
  const items = (await res.json()) as unknown[];
  return items.length;
}
`, 2, 'Falta `await` delante de `fetch(...)`: sin él, `res` es `Promise<Response>`, que no tiene la propiedad `.ok`.'),
      CMP('Necesitas cargar usuarios y etiquetas independientes al abrir la pantalla. ¿Qué opción es mejor?', S`
const [users, labels] = await Promise.all([
  fetchUsers(),
  fetchLabels(),
]);
`, S`
const users = await fetchUsers();
const labels = await fetchLabels();
`, 'a', 'En la opción B la segunda petición espera a que termine la primera sin necesidad; `Promise.all` las lanza en paralelo reduciendo la latencia total.'),
      Q('Tienes `async function getUser(): Promise<User>` y escribes `const u = getUser()` sin `await`. ¿Qué tipo infiere TypeScript para `u`?', [
        '`User`',
        '`Promise<User>`',
        '`User | undefined`',
        '`void`',
      ], 1, 'Sin `await`, una función `async` devuelve el envoltorio `Promise<User>`, no el valor resuelto.'),
    ]),
  ],
};

export default world;
