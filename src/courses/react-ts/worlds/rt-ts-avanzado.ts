import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, WARN } from '../../helpers';

const world: World = {
  id: 'rt-ts-avanzado',
  emoji: '🧬',
  color: '#e6c34a',
  level: 'Avanzado',
  title: 'TypeScript Avanzado',
  desc: 'Uniones discriminadas con never, mapped y conditional types, template literals, satisfies, type guards, Zod y módulos.',
  lessons: [

    L('discriminated-unions', 'Uniones discriminadas y exhaustividad con never', [
      T('<p>Modelar peticiones con booleanos sueltos (<code>isLoading</code>, <code>error</code>, <code>data</code>) abre la puerta a estados imposibles, como estar cargando y tener error a la vez. Una <b>unión discriminada</b> usa una propiedad literal común (<code>status</code>) para que cada estado tenga exactamente los campos que le tocan.</p><p>Combinada con <code>never</code> en el <code>default</code>, el compilador te avisa si añades un estado nuevo y olvidas manejarlo.</p>'),
      C(S`
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

function assertNever(x: never): never {
  throw new Error(‵Estado no manejado: ¤{JSON.stringify(x)}‵);
}

function renderMessage(state: AsyncState<string[]>): string {
  switch (state.status) {
    case 'idle':    return 'Pulsa para buscar';
    case 'loading': return 'Cargando...';
    case 'success': return ‵¤{state.data.length} resultados‵;
    case 'error':   return ‵Error: ¤{state.message}‵;
    default:        return assertNever(state);
  }
}
`, 'RequestState.ts', 'ts'),
      CMP('¿Qué diseño evita estados contradictorios en tiempo de compilación?', S`
interface FetchState<T> {
  loading: boolean;
  data?: T;
  error?: string;
}
`, S`
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };
`, 'b', 'Con flags sueltos nada impide `{ loading: true, error: "500", data: [...] }`. La unión discriminada garantiza un único estado válido a la vez.'),
      BUG('Falta cubrir un caso de `Status` y TypeScript lo delata con `never`. ¿Qué línea falla al compilar?', S`
type Status = 'idle' | 'loading' | 'error';

function getLabel(status: Status): string {
  switch (status) {
    case 'idle': return 'Listo';
    case 'loading': return 'Cargando';
    default: {
      const check: never = status;
      return check;
    }
  }
}
`, 8, 'Como falta `case "error"`, en el `default` `status` todavía es `"error"`, y `"error"` no es asignable a `never`.'),
      Q('¿Qué ventaja aporta `const _: never = state` en la rama `default` de un `switch`?', [
        'Acelera la ejecución del `switch` en V8',
        'Convierte cualquier objeto en `undefined`',
        'Provoca un error de compilación si agregas un nuevo caso a la unión y olvidas manejarlo aquí',
        'Evita escribir la palabra `return`',
      ], 2, 'La comprobación exhaustiva con `never` convierte futuros olvidos en errores de compilación inmediatos.'),
    ]),

    L('mapped-conditional', 'Mapped Types y Conditional Types', [
      T('<p>Los <b>Mapped Types</b> transforman cada propiedad de un tipo recorriendo sus claves (<code>[K in keyof T]</code>). Los <b>Conditional Types</b> toman decisiones a nivel de tipo (<code>T extends U ? X : Y</code>) y pueden extraer subtipos usando <code>infer</code>.</p>'),
      C(S`
// Mapped type: todas las propiedades aceptan null
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

// Quitar modificadores con -readonly o -?
type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

// Conditional type + infer para desempaquetar una Promise
type Unwrap<T> = T extends Promise<infer R> ? R : T;

type A = Unwrap<Promise<number>>; // number
type B = Unwrap<string>;          // string
`, 'TypeTransforms.ts', 'ts'),
      F('Completa un mapped type de solo lectura y un conditional type.', S`
type MyReadonly<T> = {
  [[readonly]] [K [[in]] keyof T]: T[K];
};

type ArrayItem<T> = T extends Array<[[infer]] Item> ? Item : never;
`, ['extends', 'of', 'typeof']),
      M('Sintaxis avanzada → significado', [
        ['`[K in keyof T]`', 'Itera sobre cada clave de `T`'],
        ['`-?`', 'Elimina el modificador opcional de las propiedades'],
        ['`T extends U ? A : B`', 'Elige el tipo `A` o `B` según compatibilidad'],
        ['`infer R`', 'Declara una variable de tipo deducida en una condición'],
      ]),
      Q('¿Para qué sirve `infer` dentro de un conditional type?', [
        'Para inferir el tipo de una variable JS en tiempo de ejecución',
        'Para capturar y nombrar una parte interna de un tipo que coincide con `extends`',
        'Para desactivar el modo estricto en una línea',
        'Para convertir una `interface` en `enum`',
      ], 1, 'Con `infer` extraes piezas internas, como el tipo resuelto de una `Promise<R>` o los parámetros de una función.'),
    ]),

    L('template-literals', 'Template Literal Types y manipulación de claves', [
      T('<p>Al igual que los template strings de JS, los <b>Template Literal Types</b> combinan literales para fabricar uniones de strings verificadas por el compilador. Combinados con <code>Capitalize&lt;S&gt;</code> o <code>Uppercase&lt;S&gt;</code> generan nombres de eventos o rutas de API sin errores de dedo.</p>'),
      C(S`
type Entity = 'task' | 'user';
type ApiRoute = ‵/api/v1/¤{Entity}s‵; // '/api/v1/tasks' | '/api/v1/users'

type EventName = 'click' | 'focus';
type HandlerName = ‵on¤{Capitalize<EventName>}‵; // 'onClick' | 'onFocus'

type EventHandlers<T extends string> = {
  [K in T as ‵on¤{Capitalize<K>}‵]?: () => void;
};

const handlers: EventHandlers<'save' | 'cancel'> = {
  onSave: () => console.log('Guardado'),
};
`, 'EventNames.ts', 'ts'),
      F('Genera los nombres de eventos con inicial en mayúscula usando template literal types.', S`
type Action = 'open' | 'close';
type ActionHandler = ‵on[[¤{Capitalize<Action>}]]‵;
`, ['¤{Uppercase<Action>}', '¤{Action}', '¤{Lowercase<Action>}']),
      SORT('Sea `type Token = ‵¤{"sm" | "lg"}-¤{"solid" | "ghost"}‵`. Clasifica cada string:', ['Válido según Token ✅', 'Inválido ❌'], [
        ['`"sm-solid"`', 0],
        ['`"lg-ghost"`', 0],
        ['`"md-solid"`', 1],
        ['`"sm_ghost"`', 1],
        ['`"lg-solid"`', 0],
      ]),
      Q('Si `Size = "sm" | "md" | "lg"` y `Color = "blue" | "red"`, ¿cuántos literales genera `‵¤{Size}-¤{Color}‵`?', [
        '3',
        '5',
        '6',
        '1 (se concatena como `string`)',
      ], 2, 'TypeScript calcula el producto cartesiano de ambas uniones: 3 × 2 = 6 combinaciones literales exactas.'),
    ]),

    L('as-const-satisfies', 'as const y el operador satisfies', [
      T('<p>Cuando anotas una constante con <code>const palette: Record&lt;string, string&gt; = ...</code>, validas la forma pero <b>pierdes las claves exactas</b> y los literales. Con <code>as const</code> congelas literales como <code>readonly</code>, y con <code>satisfies</code> validas contra un contrato <b>manteniendo la inferencia estrecha</b>.</p>'),
      C(S`
type ColorValue = string | [number, number, number];

const themeColors = {
  primary: '#38bdf8',
  accent: [167, 139, 250],
} satisfies Record<'primary' | 'accent', ColorValue>;

// ¡Gracias a satisfies, TS sabe que primary es string y accent es array!
themeColors.primary.toUpperCase();
themeColors.accent.map((n) => n + 1);

const ROUTES = {
  home: '/',
  tasks: '/tasks',
} as const;
`, 'ThemeConfig.ts', 'ts'),
      CMP('Queremos validar las rutas contra `Record<string, string>`, pero conservar autocompletado de `routes.home` como `"/"`. ¿Cuál es mejor?', S`
const routes = {
  home: '/',
  tasks: '/tasks',
} as const satisfies Record<string, string>;
`, S`
const routes: Record<string, string> = {
  home: '/',
  tasks: '/tasks',
};
`, 'a', 'La anotación `: Record<string, string>` ensancha el tipo y permite acceder a `routes.cualquierCosa`; `satisfies` valida sin perder las claves exactas.'),
      BUG('¿Qué línea rechaza TypeScript por usar `as const`?', S`
const routes = {
  home: '/',
  tasks: '/tasks',
} as const;

routes.tasks = '/dashboard';
`, 6, '`as const` marca todas las propiedades como `readonly`; intentar reasignar `routes.tasks` falla en compilación.'),
      Q('¿Qué ventaja exclusiva ofrece `satisfies` frente a una anotación `: Type`?', [
        'Comprueba que el valor cumple el contrato `Type` sin perder los tipos literales más específicos inferidos',
        'Convierte errores de compilación en warnings en runtime',
        'Evita escribir `export` en objetos',
        'Valida JSON que viene del servidor automáticamente',
      ], 0, '`satisfies` valida la compatibilidad estructural mientras conserva el tipo más estrecho posible para el consumidor.'),
    ]),

    L('type-guards', 'Type Guards (is) y Assertion Functions (asserts)', [
      T('<p>Cuando recibes datos de tipo <code>unknown</code> o uniones complejas, puedes encapsular la lógica de validación en funciones reutilizables. Un <b>type guard</b> retorna <code>val is Tipo</code>; una <b>assertion function</b> usa <code>asserts val is Tipo</code> y lanza un error si no se cumple.</p>'),
      C(S`
interface ApiError {
  code: number;
  message: string;
}

function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as ApiError).code === 'number' &&
    'message' in err &&
    typeof (err as ApiError).message === 'string'
  );
}

function assertNonNull<T>(val: T | null | undefined, name: string): asserts val is T {
  if (val == null) throw new Error(‵Se esperaba ¤{name}‵);
}
`, 'Guards.ts', 'ts'),
      O('Ordena las líneas para construir un type guard seguro para `Task`.', [
        'function isTask(value: unknown): value is { id: string; title: string } {',
        '  if (typeof value !== "object" || value === null) return false;',
        '  const record = value as Record<string, unknown>;',
        '  return typeof record.id === "string" && typeof record.title === "string";',
        '}',
      ]),
      BUG('TypeScript se queja en `input.name` porque no hizo narrowing. ¿Qué línea tiene la firma incompleta?', S`
interface User { id: string; name: string }

function isUser(val: unknown): boolean {
  return typeof val === 'object' && val !== null && 'name' in val;
}

function greet(input: unknown) {
  if (isUser(input)) console.log(input.name);
}
`, 3, '`isUser` devuelve `: boolean` en lugar del predicado `: val is User`, así que el compilador no sabe qué tipo garantiza cuando devuelve `true`.'),
      Q('¿En qué se diferencia `asserts val is User` de `val is User`?', [
        'No se diferencian, son intercambiables en un `if`',
        'Un `val is User` devuelve booleano para usarlo en `if`; `asserts val is User` lanza error si falla y hace narrowing en las líneas siguientes sin `if`',
        '`asserts` solo funciona en tests unitarios con Vitest',
        '`asserts` elimina el chequeo en tiempo de ejecución',
      ], 1, 'Las assertion functions estrechan el resto del ámbito asumiendo que, si no lanzaron excepción, la condición es verdadera.'),
    ]),

    L('zod-runtime', 'Validación en runtime con Zod: tipos vs realidad', [
      T('<p>Regla vital de TypeScript: <b>todos los tipos desaparecen al compilar a JavaScript</b>. Si haces <code>(await res.json()) as Task</code> y la API cambia un campo, el código explotará en el navegador del usuario.</p><p><b>Zod</b> resuelve ambos mundos: valida los datos en tiempo de ejecución y deriva el tipo TypeScript desde el mismo esquema con <code>z.infer</code>.</p>'),
      C(S`
import { z } from 'zod';

export const taskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, 'El título es obligatorio'),
  done: z.boolean().default(false),
  priority: z.enum(['low', 'medium', 'high']),
});

export type Task = z.infer<typeof taskSchema>;

export function parseTask(raw: unknown): Task | null {
  const result = taskSchema.safeParse(raw);
  if (!result.success) {
    console.warn(result.error.flatten());
    return null;
  }
  return result.data;
}
`, 'TaskSchema.ts', 'ts'),
      WARN('Evita escribir una `interface Task` manual y aparte un `taskSchema` duplicado: usa `z.infer<typeof taskSchema>` para tener una única fuente de verdad entre runtime y compilación.'),
      F('Completa el esquema Zod y deriva automáticamente el tipo TypeScript.', S`
const userSchema = z.[[object]]({
  id: z.string(),
  age: z.number().int(),
});

type User = z.[[infer]]<typeof userSchema>;
`, ['shape', 'typeof', 'parse']),
      Q('¿Por qué suele preferirse `schema.safeParse(raw)` frente a `schema.parse(raw)` al validar datos de formulario o API?', [
        '`safeParse` es más rápido porque salta validaciones',
        '`parse` no infiere tipos en TypeScript',
        '`safeParse` devuelve `{ success: true, data } | { success: false, error }` sin lanzar una excepción no controlada',
        '`safeParse` envía el error automáticamente al servidor',
      ], 2, '`safeParse` devuelve una unión discriminada tipada, lo que te permite manejar errores limpiamente sin bloques `try/catch`.'),
    ]),

    L('modulos-errores', 'Módulos, archivos .d.ts y errores comunes', [
      T('<p>En proyectos Vite + TS modernos importamos módulos ESM. Usar <code>import type</code> indica al bundler que ese símbolo solo existe en compilación. Cuando importas assets (<code>.svg</code>) o librerías JS sin tipos, los archivos <code>.d.ts</code> declaran sus módulos.</p><p>Aprender a leer los códigos de error de <code>tsc</code> te ahorra horas de frustración.</p>'),
      C(S`
// src/vite-env.d.ts
/// <reference types="vite/client" />

declare module '*.svg?react' {
  import type { FunctionComponent, SVGProps } from 'react';
  const Component: FunctionComponent<SVGProps<SVGSVGElement>>;
  export default Component;
}

// src/components/Header.tsx -> importación solo de tipos
import type { Task } from '../entities/task';
`, 'vite-env.d.ts', 'ts'),
      M('Error común de TypeScript → causa y solución', [
        ['`TS2322: Type X is not assignable to Y`', 'El valor no cumple el tipo esperado; revisa uniones o literales'],
        ['`TS7006: Parameter implicitly has an "any" type`', 'Falta anotar un parámetro en modo `strict`'],
        ['`TS2532: Object is possibly "undefined"`', 'Comprueba `if (x)` o usa `?.` / `??`'],
        ['`TS2307: Cannot find module`', 'Falta instalar `@types/...`, revisar alias o añadir `.d.ts`'],
      ]),
      BUG('El compilador dice: `Argument of type "string" is not assignable to parameter of type "Method"`. ¿Qué línea ensanchó el tipo?', S`
type Method = 'GET' | 'POST';
function send(url: string, method: Method) { return ‵¤{method} ¤{url}‵; }

const req = { url: '/tasks', method: 'GET' };
send(req.url, req.method);
`, 4, 'Al declarar `const req = { ... }` sin `as const` ni anotación explícita, TypeScript infiere `req.method` como `string` general en vez de `"GET"`.'),
      Q('¿Qué ventaja práctica tiene escribir `import type { Task } from "./types"` con `verbatimModuleSyntax` o Vite?', [
        'Permite usar `Task` como objeto en `console.log(Task)`',
        'Convierte interfaces en clases automáticamente',
        'Acelera `npm install`',
        'Garantiza que el import se borre por completo al transpilar a JS y evita dependencias circulares en runtime',
      ], 3, '`import type` asegura que el bundler elimine la importación en la salida JavaScript al 100%.'),
    ]),
  ],
};

export default world;
