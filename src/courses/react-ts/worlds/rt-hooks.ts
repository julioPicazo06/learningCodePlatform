import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W, WARN } from '../../helpers';

const world: World = {
  id: 'rt-hooks',
  emoji: '🪝',
  color: '#a78bfa',
  level: 'Intermedio-Avanzado',
  title: 'Hooks & React Moderno',
  desc: 'useReducer, custom hooks con cancelación, useRef y useLayoutEffect, memoización, Suspense, Error Boundaries, React 19 y resortes.',
  lessons: [

    L('use-reducer', 'useReducer: estado complejo y transiciones claras', [
      T('<p>Cuando un estado tiene varios subcampos que cambian juntos o muchas transiciones posibles, varios <code>useState</code> sueltos se desincronizan fácil. Con <code>useReducer</code> concentras las reglas en una función pura <code>(state, action) =&gt; nextState</code> tipada con uniones discriminadas.</p>'),
      C(S`
import { useReducer } from 'react';

interface FilterState { query: string; onlyPending: boolean }
type FilterAction =
  | { type: 'setQuery'; query: string }
  | { type: 'togglePending' }
  | { type: 'reset' };

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'setQuery':      return { ...state, query: action.query };
    case 'togglePending': return { ...state, onlyPending: !state.onlyPending };
    case 'reset':         return { query: '', onlyPending: false };
  }
}

export function TaskFilters() {
  const [state, dispatch] = useReducer(filterReducer, { query: '', onlyPending: false });
  return (
    <button onClick={() => dispatch({ type: 'togglePending' })}>
      Pendientes: {state.onlyPending ? 'Sí' : 'No'}
    </button>
  );
}
`, 'TaskFilters.tsx'),
      F('Completa la llamada a `useReducer` y el envío de una acción tipada.', S`
const [state, [[dispatch]]] = [[useReducer]](filterReducer, { query: '', onlyPending: false });
// ...
<button onClick={() => dispatch({ [[type]]: 'reset' })}>Limpiar</button>
`, ['setState', 'useState', 'action']),
      BUG('El reducer actualiza los datos pero React no re-renderiza la lista. ¿Qué líneas rompen el contrato del reducer?', S`
function cartReducer(state: { items: string[] }, action: { type: 'add'; item: string }) {
  switch (action.type) {
    case 'add':
      state.items.push(action.item);
      return state;
    default:
      return state;
  }
}
`, [4, 5], 'Un reducer debe ser puro e inmutable: mutar `state.items` y devolver la misma referencia `state` impide que React detecte el cambio. Devuelve `{ ...state, items: [...state.items, action.item] }`.'),
      Q('¿Por qué un reducer nunca debe ejecutar llamadas `fetch` ni efectos secundarios dentro?', [
        'Porque JavaScript prohíbe `async` dentro de un `switch`',
        'Porque `useReducer` solo acepta objetos sin funciones',
        'Porque debe ser una función pura y predecible; en StrictMode React puede invocarlo dos veces para detectar impurezas',
        'Porque los reducers solo corren en el servidor',
      ], 2, 'La pureza garantiza que ante el mismo `(state, action)` siempre obtengas el mismo resultado, facilitando tests unitarios triviales.'),
    ]),

    L('custom-hooks', 'Custom Hooks y cancelación cooperativa', [
      T('<p>Extraer lógica con estado a un <b>Custom Hook</b> (nombre que empieza por <code>use</code>) mantiene tus componentes limpios y reutilizables. Si el hook dispara peticiones asíncronas, debes cancelar la petición anterior cuando cambian las dependencias usando <code>AbortController</code> para evitar condiciones de carrera.</p><p>Prueba cómo la cancelación cooperativa corta trabajo obsoleto en el simulador:</p>'),
      W('taskgroup'),
      C(S`
import { useEffect, useState } from 'react';

export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(‵HTTP ¤{res.status}‵);
        return res.json() as Promise<T>;
      })
      .then((json) => { setData(json); setError(null); })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError('No se pudo cargar');
      });

    return () => controller.abort();
  }, [url]);

  return { data, error };
}
`, 'useFetch.ts', 'ts'),
      CMP('El usuario escribe "re" y luego "react" rápido. Si la primera respuesta tarda más que la segunda, ¿qué versión evita mostrar datos viejos?', S`
useEffect(() => {
  const controller = new AbortController();
  fetch(‵/api/search?q=¤{query}‵, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((e) => { if (e.name !== 'AbortError') setError(e); });
  return () => controller.abort();
}, [query]);
`, S`
useEffect(() => {
  fetch(‵/api/search?q=¤{query}‵)
    .then((r) => r.json())
    .then(setResults);
}, [query]);
`, 'a', 'Al cambiar `query`, el cleanup ejecuta `controller.abort()`, cancelando la petición obsoleta antes de que sobrescriba el estado nuevo.'),
      Q('¿Cuál es una regla obligatoria de todos los hooks (nativos y custom hooks)?', [
        'Llamarlos siempre al nivel superior del componente o de otro hook, nunca dentro de `if`, bucles o callbacks',
        'Declararlos siempre dentro de un `useEffect`',
        'Que devuelvan obligatoriamente un array `[valor, setter]`',
        'Importarlos desde un archivo `.tsx` únicamente',
      ], 0, 'React identifica cada hook por su orden de llamada en cada render; llamarlos condicionalmente rompe ese índice interno.'),
    ]),

    L('use-ref-layout', 'useRef y useLayoutEffect: DOM y valores sin re-render', [
      T('<p><code>useRef&lt;T&gt;(inicial)</code> crea una caja persistente (<code>.current</code>) que puedes mutar entre renders <b>sin disparar un re-render</b>, o vincular a un nodo DOM (<code>ref={inputRef}</code>).</p><p>Por su parte, <code>useLayoutEffect</code> corre síncronamente justo después de actualizar el DOM y <b>antes de que el navegador pinte</b> en pantalla: perfecto para medir anchos/posiciones sin parpadeos.</p>'),
      C(S`
import { useLayoutEffect, useRef, useState } from 'react';

export function AutoFocusTooltip({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const renderCount = useRef(0);
  const [width, setWidth] = useState(0);

  renderCount.current += 1; // no provoca nuevo render

  useLayoutEffect(() => {
    if (boxRef.current) {
      setWidth(boxRef.current.getBoundingClientRect().width);
    }
  }, [text]);

  return (
    <div ref={boxRef}>
      {text} ({Math.round(width)}px)
    </div>
  );
}
`, 'AutoFocusTooltip.tsx'),
      SORT('¿Lo guardarías en `useState` o en `useRef`?', ['useState (afecta al JSX) 🎨', 'useRef (no dispara re-render) 📌'], [
        ['Texto actual del buscador mostrado en el input', 0],
        ['Referencia a un `<input>` para hacer `.focus()`', 1],
        ['ID de un `setTimeout` para poder cancelarlo luego', 1],
        ['Flag `isModalOpen` que abre o cierra un diálogo', 0],
      ]),
      BUG('El usuario pulsa el botón pero el número en pantalla siempre se queda en `0`. ¿Qué líneas explican el problema?', S`
function ClickTracker() {
  const countRef = useRef(0);
  const handleClick = () => {
    countRef.current += 1;
  };
  return <button onClick={handleClick}>Clics: {countRef.current}</button>;
}
`, [2, 6], 'Modificar `countRef.current` NO avisa a React para re-renderizar. Todo dato que deba verse actualizado en el JSX pertenece a `useState` (o `useReducer`).'),
      Q('¿Cuándo debes elegir `useLayoutEffect` en lugar de `useEffect`?', [
        'Siempre que hagas llamadas `fetch` a una API',
        'Cuando necesitas medir el DOM y ajustar estilo/posición antes de que el navegador pinte ese frame, evitando parpadeos',
        'Cuando quieres que el código corra en otro hilo Web Worker',
        'Para evitar declarar un array de dependencias',
      ], 1, '`useLayoutEffect` bloquea brevemente el pintado para que el usuario nunca vea un salto visual intermedio; para el resto usa `useEffect`.'),
    ]),

    L('memoizacion', 'Memoización: React.memo, useMemo y useCallback', [
      T('<p>Cuando un componente padre se actualiza, React vuelve a renderizar por defecto a sus hijos. Si un hijo es costoso o recibe listas enormes, puedes memoizar el componente con <code>React.memo</code>, valores calculados con <code>useMemo</code> e identidad de funciones con <code>useCallback</code>.</p><p>Observa cómo cambian los re-renders entre padre e hijo en el simulador:</p>'),
      W('rerender'),
      C(S`
import { memo, useCallback, useMemo, useState } from 'react';

const TaskItem = memo(function TaskItem({ title, onSelect }: { title: string; onSelect: (t: string) => void }) {
  return <li onClick={() => onSelect(title)}>{title}</li>;
});

export function SearchableList({ items }: { items: string[] }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');

  const filtered = useMemo(
    () => items.filter((item) => item.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );

  const handleSelect = useCallback((title: string) => setSelected(title), []);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>Elegida: {selected}</p>
      <ul>{filtered.map((t) => <TaskItem key={t} title={t} onSelect={handleSelect} />)}</ul>
    </>
  );
}
`, 'SearchableList.tsx'),
      WARN('No envuelvas cada componente y función con `memo` / `useCallback` por reflejo: comparar props y gestionar cachés tiene coste. Mide primero con React DevTools Profiler.'),
      M('Herramienta de memoización → qué estabiliza', [
        ['`React.memo(Comp)`', 'Evita re-renderizar un componente si sus props no cambiaron por referencia'],
        ['`useMemo(() => calc, deps)`', 'Memoriza el resultado de un cálculo costoso o un objeto derivado'],
        ['`useCallback(fn, deps)`', 'Conserva la misma referencia de una función callback entre renders'],
        ['React Compiler', 'Analiza dependencias automáticamente en compilación para memoizar sin boilerplate'],
      ]),
      Q('Envuelves `Child` con `React.memo`, pero el padre le pasa `onSave={() => save(id)}` sin `useCallback`. ¿Qué sucede al re-renderizar el padre?', [
        '`Child` nunca vuelve a renderizarse pase lo que pase',
        'React lanza una advertencia en consola',
        '`Child` se re-renderiza igual porque la arrow inline crea una nueva referencia de función en cada render',
        '`React.memo` elimina automáticamente la prop `onSave`',
      ], 2, '`React.memo` compara props con `Object.is`: dos funciones recién creadas nunca son idénticas (`fn1 !== fn2`).'),
    ]),

    L('suspense-boundaries', 'Suspense, use() y Error Boundaries', [
      T('<p><b>Suspense</b> muestra un <code>fallback</code> declarativo mientras un subárbol espera código <i>lazy</i> o datos asíncronos. En React 19, la API <code>use(promise)</code> lee una promesa creada fuera del render (por ejemplo desde caché o props).</p><p>Los <b>Error Boundaries</b> actúan como un <code>try/catch</code> visual para errores ocurridos durante el renderizado del árbol hijo.</p>'),
      C(S`
import { Component, Suspense, use, type ReactNode } from 'react';

class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}

function UserName({ userPromise }: { userPromise: Promise<{ name: string }> }) {
  const user = use(userPromise);
  return <h2>{user.name}</h2>;
}

export function ProfileSection({ userPromise }: { userPromise: Promise<{ name: string }> }) {
  return (
    <ErrorBoundary fallback={<p>Algo salió mal al cargar el perfil.</p>}>
      <Suspense fallback={<p>Cargando perfil...</p>}>
        <UserName userPromise={userPromise} />
      </Suspense>
    </ErrorBoundary>
  );
}
`, 'ProfileSection.tsx'),
      O('Ordena de fuera hacia dentro cómo envolver un componente que usa `use(promise)` para proteger carga y errores.', [
        '<ErrorBoundary fallback={<ErrorCard />}>',
        '  <Suspense fallback={<Spinner />}>',
        '    <UserName userPromise={promise} />',
        '  </Suspense>',
        '</ErrorBoundary>',
      ]),
      BUG('Este componente provoca un bucle infinito de suspensiones en Suspense. ¿Qué línea es la culpable?', S`
function UserDetails({ id }: { id: string }) {
  const userPromise = fetchUser(id);
  const user = use(userPromise);
  return <h2>{user.name}</h2>;
}
`, 2, 'Llamar a `fetchUser(id)` dentro del render crea una **nueva** Promesa en cada intento de renderizado. La promesa debe venir cacheada o creada fuera (p. ej. TanStack Query / router loader).'),
      Q('¿Qué tipo de errores NO captura un Error Boundary tradicional de React?', [
        'Errores lanzados al renderizar JSX de un hijo',
        'Errores dentro del constructor de un componente hijo',
        'Errores en `static getDerivedStateFromError` de un hijo',
        'Errores lanzados dentro de un event handler (`onClick`) o un `setTimeout` asíncrono',
      ], 3, 'Los Error Boundaries capturan errores en renderizado y ciclo de vida del árbol hijo; en handlers (`onClick`) debes usar `try/catch`.'),
    ]),

    L('concurrencia-react19', 'Concurrencia y React 19: Transitions, Actions y Compiler', [
      T('<p>La <b>concurrencia</b> permite que escribir en un input siga fluido aunque debajo haya un filtro lento: marcas la actualización pesada con <code>useTransition</code> o <code>useDeferredValue</code>.</p><p>En <b>React 19</b> se suman las <b>Actions</b> con <code>useActionState</code> (estado pendiente y errores de formulario), <code>useOptimistic</code> (UI instantánea antes de responder el servidor) y <b>React Compiler</b>.</p>'),
      C(S`
import { useActionState, useOptimistic, useTransition } from 'react';

async function saveTaskAction(_prev: string | null, formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  if (!title) return 'Escribe un título';
  await fetch('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) });
  return null;
}

export function QuickTaskForm({ tasks }: { tasks: string[] }) {
  const [error, formAction, isPending] = useActionState(saveTaskAction, null);
  const [optimisticTasks, addOptimistic] = useOptimistic(tasks, (cur, next: string) => [...cur, next]);
  const [, startTransition] = useTransition();

  return (
    <form action={(fd) => { addOptimistic(String(fd.get('title'))); startTransition(() => formAction(fd)); }}>
      <input name="title" />
      <button disabled={isPending}>{isPending ? 'Guardando...' : 'Agregar'}</button>
      {error && <p>{error}</p>}
      <ul>{optimisticTasks.map((t) => <li key={t}>{t}</li>)}</ul>
    </form>
  );
}
`, 'QuickTaskForm.tsx'),
      M('API moderna de React → para qué sirve', [
        ['`useTransition`', 'Marca una actualización como no urgente para no bloquear la interacción'],
        ['`useDeferredValue`', 'Difiere un valor recibido por props manteniendo la versión previa fluida'],
        ['`useActionState`', 'Gestiona resultado, error y estado `isPending` de una Form Action'],
        ['`useOptimistic`', 'Muestra un resultado optimista inmediato mientras se resuelve la petición'],
      ]),
      CMP('Un buscador filtra 10.000 tarjetas pesadas en cada tecla y el cursor se traba. ¿Qué mejora la fluidez?', S`
const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
// El input usa query; la lista pesada usa deferredQuery
`, S`
const [query, setQuery] = useState('');
// Input y lista de 10.000 tarjetas se recalculan urgente y síncronamente con query
`, 'a', '`useDeferredValue` mantiene el input inmediato y permite a React interrumpir o posponer el render pesado de la lista.'),
      Q('¿Qué ocurre automáticamente si la Action falla después de haber mostrado un estado con `useOptimistic`?', [
        'El dato optimista queda grabado para siempre en `localStorage`',
        'React revierte automáticamente al último estado real confirmado al terminar la transición',
        'Toda la aplicación se recarga',
        'El navegador lanza un `alert()`',
      ], 1, '`useOptimistic` solo aplica el valor temporal mientras dura la Action asíncrona en curso; al terminar vuelve al estado fuente.'),
    ]),

    L('animaciones-spring', 'Animaciones fluidas con física de resortes', [
      T('<p>Las animaciones por duración fija se sienten rígidas cuando el usuario las interrumpe a mitad de camino. Con <b>física de resortes (springs)</b> defines rigidez (<code>stiffness</code>), amortiguamiento (<code>damping</code>) y masa (<code>mass</code>), logrando transiciones orgánicas en React (p. ej. con <code>motion/react</code>).</p><p>Experimenta cambiando rigidez y amortiguamiento en el laboratorio de resortes:</p>'),
      W('spring'),
      C(S`
import { motion, useReducedMotion } from 'motion/react';

export function AnimatedTaskCard({ title, done }: { title: string; done: boolean }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      layout
      animate={{ scale: done ? 0.98 : 1, opacity: done ? 0.7 : 1 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { type: 'spring', stiffness: 320, damping: 24, mass: 0.8 }
      }
      className="task-card"
    >
      {title}
    </motion.div>
  );
}
`, 'AnimatedTaskCard.tsx'),
      Q('¿Qué efecto visual ocurre cuando reduces demasiado el `damping` (amortiguamiento) manteniendo alta la rigidez?', [
        'La animación se congela antes de llegar al destino',
        'Se convierte en un desplazamiento lineal constante',
        'El elemento oscila y rebota varias veces alrededor del destino antes de estabilizarse',
        'Desaparece la preferencia `prefers-reduced-motion`',
      ], 2, 'Poco amortiguamiento significa menos fricción: el resorte pasa de largo su posición final y rebota hasta disipar energía.'),
      SORT('Clasifica cada configuración en física de resorte vs accesibilidad/rendimiento CSS:', ['Física Spring 🌀', 'Accesibilidad y Fluidez ⚡'], [
        ['`stiffness: 320`', 0],
        ['`damping: 24`', 0],
        ['Respetar `useReducedMotion()` / `prefers-reduced-motion`', 1],
        ['Animar `transform` y `opacity` en lugar de `width`/`top`', 1],
        ['`mass: 0.8`', 0],
      ]),
    ]),
  ],
};

export default world;
