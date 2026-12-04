import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, TIP, W, WARN } from '../../helpers';

const world: World = {
  id: 'rt-esencial',
  emoji: '⚛️',
  color: '#38bdf8',
  level: 'Intermedio',
  title: 'React Esencial',
  desc: 'Componentes funcionales y JSX, props tipadas y children, estado y eventos, listas, useEffect, Context y composición.',
  lessons: [

    L('componentes-jsx', 'Componentes funcionales y JSX', [
      T('<p>En React moderno cada pieza de interfaz es una <b>función que devuelve JSX</b>: la UI es una función pura de sus datos y estado. El JSX se compila a llamadas de JavaScript, por eso sigue reglas precisas:</p><ul><li>Devuelve un único nodo raíz o envuelve varios con un <b>Fragment</b> (<code>&lt;&gt;...&lt;/&gt;</code>).</li><li>Usa <code>className</code> en lugar de <code>class</code> y llaves <code>{...}</code> para insertar expresiones JS.</li></ul>'),
      C(S`
interface WelcomeProps {
  userName: string;
  unreadCount: number;
}

export function WelcomeBanner({ userName, unreadCount }: WelcomeProps) {
  return (
    <>
      <h1 className="title">Hola, {userName}</h1>
      {unreadCount > 0 ? (
        <p>Tienes {unreadCount} mensajes nuevos</p>
      ) : (
        <p>Estás al día ✨</p>
      )}
    </>
  );
}
`, 'WelcomeBanner.tsx'),
      TIP('Cuidado con `{count && <Badge />}`: si `count` vale `0`, JavaScript devuelve `0` y React pinta un `0` literal en pantalla. Usa siempre `{count > 0 && <Badge />}` o un ternario.'),
      BUG('Cuando `count` es `0`, la pantalla muestra un extraño `0`. ¿Qué línea causa ese bug visual?', S`
function TaskBadge({ count }: { count: number }) {
  return (
    <div>
      {count && <span className="badge">{count} pendientes</span>}
    </div>
  );
}
`, 4, '`0 && <span...>` evalúa a `0`, y React renderiza el número `0`. Hay que convertir la condición a booleano (`count > 0`).'),
      Q('¿Para qué sirve `<>...</>` (`Fragment`) en JSX?', [
        'Para crear un `<div>` invisible con CSS `display: none`',
        'Para agrupar varios elementos hermanos sin añadir ningún nodo extra al DOM',
        'Para memorizar el componente y evitar re-renders',
        'Para capturar errores dentro del árbol JSX',
      ], 1, 'Un Fragment agrupa elementos hijos sin ensuciar el DOM real con `<div>` innecesarios.'),
    ]),

    L('props-children', 'Props tipadas y children', [
      T('<p>Las <b>props</b> son los argumentos de entrada de tu componente (siempre de solo lectura). Para recibir contenido anidado usa <code>children: React.ReactNode</code>, y cuando envuelvas elementos HTML nativos hereda sus atributos con <code>React.ComponentProps&lt;&#39;button&#39;&gt;</code>.</p>'),
      C(S`
import type { ComponentProps, ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
}

export function Card({ title, children }: CardProps) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

interface ActionButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'ghost';
}

export function ActionButton({ variant = 'primary', className = '', ...rest }: ActionButtonProps) {
  return <button className={‵btn btn-¤{variant} ¤{className}‵} {...rest} />;
}
`, 'CardAndButton.tsx'),
      F('Tipa las props de `Panel` aceptando cualquier contenido JSX en `children` y texto en `heading`.', S`
import type { ReactNode } from 'react';

interface PanelProps {
  heading: [[string]];
  children: [[ReactNode]];
}
`, ['JSX.Element[]', 'any', 'number']),
      CMP('Queremos un botón reutilizable que acepte `disabled`, `onClick`, `aria-label` y una prop propia `variant`. ¿Cuál es mejor?', S`
interface BtnProps extends React.ComponentProps<'button'> {
  variant?: 'primary' | 'ghost';
}
function Btn({ variant = 'primary', ...props }: BtnProps) {
  return <button data-variant={variant} {...props} />;
}
`, S`
interface BtnProps {
  variant: string;
  label: any;
  onClick: any;
}
function Btn({ variant, label, onClick }: BtnProps) {
  return <button onClick={onClick}>{label}</button>;
}
`, 'a', 'Extender `ComponentProps<"button">` conserva todos los atributos HTML y eventos nativos tipados sin reinventar la rueda ni usar `any`.'),
      Q('¿Cuál es el tipo estándar y más flexible para la prop `children` en TypeScript?', [
        '`React.ReactNode`',
        '`string`',
        '`HTMLElement`',
        '`Function`',
      ], 0, '`ReactNode` acepta elementos JSX, strings, números, fragmentos, arrays y `null`/`undefined`.'),
    ]),

    L('estado-eventos', 'Estado (useState) y eventos tipados', [
      T('<p>Las variables locales desaparecen en cada render. <code>useState</code> conserva el valor entre renders y avisa a React para redibujar la vista. Prueba cómo reacciona la UI en el simulador:</p><p>Recuerda actualizar objetos y arrays de forma <b>inmutable</b> (creando copias nuevas) y usar la forma funcional <code>setCount(c =&gt; c + 1)</code> cuando el nuevo valor dependa del anterior.</p>'),
      W('stateui'),
      C(S`
import { useState, type ChangeEvent } from 'react';

export function QuickCounter() {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState('');

  const handleNoteChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNote(e.target.value);
  };

  const incrementTwice = () => {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  };

  return (
    <div>
      <input value={note} onChange={handleNoteChange} placeholder="Nota rápida" />
      <button onClick={incrementTwice}>Total: {count}</button>
    </div>
  );
}
`, 'QuickCounter.tsx'),
      BUG('El usuario pulsa el botón pero la lista en pantalla nunca se actualiza. ¿Qué líneas rompen la inmutabilidad?', S`
function TaskAdder() {
  const [tasks, setTasks] = useState<string[]>([]);
  const addTask = (title: string) => {
    tasks.push(title);
    setTasks(tasks);
  };
  return <button onClick={() => addTask('Nueva')}>Añadir</button>;
}
`, [4, 5], '`tasks.push` muta el array existente y pasa la misma referencia a `setTasks`; React ve `Object.is(prev, next) === true` y omite el render. Usa `setTasks(prev => [...prev, title])`.'),
      Q('Si `count` es `0` y dentro de un handler llamas `setCount(count + 1)` tres veces seguidas, ¿qué mostrará en el siguiente render?', [
        '`3`',
        '`1`',
        '`0`',
        'Error en tiempo de ejecución',
      ], 1, 'Las tres llamadas leen el mismo `count` (`0`) del render actual y encolan `setCount(1)`. Para sumar las tres veces usa `setCount(c => c + 1)`.'),
    ]),

    L('listas-formularios', 'Listas, key estable y formularios controlados', [
      T('<p>Al renderizar colecciones con <code>.map()</code>, React necesita una prop <code>key</code> única y estable entre renders para saber qué fila cambió, se movió o se eliminó. En formularios controlados, el valor del input vive en React (<code>value</code> + <code>onChange</code>) y el envío llama a <code>e.preventDefault()</code>.</p>'),
      C(S`
import { useState, type FormEvent } from 'react';

interface Task { id: string; title: string }

export function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setTasks((prev) => [...prev, { id: crypto.randomUUID(), title: clean }]);
    setDraft('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      <ul>
        {tasks.map((task) => <li key={task.id}>{task.title}</li>)}
      </ul>
    </form>
  );
}
`, 'TaskBoard.tsx'),
      WARN('Nunca uses el índice del array (`key={index}`) en listas donde puedas insertar, borrar o reordenar elementos: React mezclará el estado interno de las filas.'),
      CMP('Necesitas una lista de tareas que se pueden eliminar o reordenar. ¿Cuál usa bien la `key`?', S`
<ul>
  {tasks.map((task, idx) => (
    <TaskRow key={idx} task={task} onDelete={removeTask} />
  ))}
</ul>
`, S`
<ul>
  {tasks.map((task) => (
    <TaskRow key={task.id} task={task} onDelete={removeTask} />
  ))}
</ul>
`, 'b', 'El índice cambia al borrar o mover elementos; un `id` estable permite a React reconciliar exactamente qué ítem cambió.'),
      O('Ordena los pasos del handler `handleSubmit` de un formulario controlado.', [
        'const handleSubmit = (e: FormEvent<HTMLFormElement>) => {',
        '  e.preventDefault();',
        '  if (!title.trim()) return;',
        '  onAdd(title.trim());',
        '  setTitle("");',
        '};',
      ]),
      Q('¿Cuál es el propósito principal de la prop `key` en listas de React?', [
        'Pasar el identificador al backend automáticamente',
        'Aplicar estilos alternos a filas pares e impares',
        'Identificar de forma única cada elemento entre renders durante la reconciliación',
        'Ordenar alfabéticamente el array antes de pintarlo',
      ], 2, 'Gracias a `key`, React identifica qué elementos permanecen, cuáles son nuevos y cuáles salieron del DOM.'),
    ]),

    L('use-effect', 'useEffect, dependencias y limpieza', [
      T('<p><code>useEffect</code> sirve para <b>sincronizar</b> tu componente con sistemas externos (timers, suscripciones, WebSockets, APIs del navegador). No lo uses para transformar datos o responder a clics.</p><p>Observa en el simulador cómo cambian las ejecuciones según el array de dependencias (sin array, <code>[]</code> o <code>[dep]</code>):</p>'),
      W('effect'),
      C(S`
import { useEffect, useState } from 'react';

export function LiveClock({ intervalMs }: { intervalMs: number }) {
  const [now, setNow] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date().toLocaleTimeString());
    }, intervalMs);

    return () => clearInterval(id); // limpieza antes de re-ejecutar o desmontar
  }, [intervalMs]);

  return <time>{now}</time>;
}
`, 'LiveClock.tsx'),
      BUG('Cuando cambia la prop `userId`, el nombre mostrado en pantalla no se actualiza nunca. ¿Qué línea tiene el bug?', S`
function UserProfile({ userId }: { userId: string }) {
  const [name, setName] = useState('');
  useEffect(() => {
    fetch(‵/api/users/¤{userId}‵).then((r) => r.json()).then((u) => setName(u.name));
  }, []);
  return <p>{name}</p>;
}
`, 5, 'El array de dependencias vacío `[]` hace que el efecto solo corra al montar; falta incluir `userId` en `[userId]` (y un `AbortController` para limpiar).'),
      SORT('¿Requiere `useEffect` o basta calcularlo en el render / handler?', ['Render / Event Handler ✅', 'Sí requiere useEffect 🔌'], [
        ['Calcular `fullName = first + " " + last` a partir de props', 0],
        ['Filtrar una lista `tasks` según `search` antes de pintarla', 0],
        ['Suscribirse a `window.addEventListener("resize", ...)`', 1],
        ['Enviar una petición al hacer clic en "Guardar"', 0],
        ['Iniciar y limpiar un `setInterval` cada segundo', 1],
      ]),
      Q('¿En qué momentos ejecuta React la función de limpieza (`return () => ...`) de un `useEffect`?', [
        'Solo cuando ocurre una excepción en el componente',
        'Únicamente al hacer `npm run build`',
        'Justo después del primer montaje',
        'Antes de volver a ejecutar el efecto por cambio de dependencias y al desmontarse el componente',
      ], 3, 'Así el efecto anterior limpia su timer o suscripción antes de que arranque el nuevo efecto o desaparezca el componente.'),
    ]),

    L('context', 'Context API: datos compartidos sin prop drilling', [
      T('<p>Pasar el tema o usuario autenticado manualmente a través de cinco niveles de componentes (<i>prop drilling</i>) vuelve rígido el árbol. <b>Context</b> permite proveer un valor arriba con un <code>Provider</code> y leerlo abajo con <code>useContext</code> desde un custom hook seguro.</p>'),
      C(S`
import { createContext, useContext, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';
interface ThemeContextValue { theme: Theme; toggle: () => void }

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return ctx;
}
`, 'ThemeContext.tsx'),
      F('Completa el contexto tipado y la guarda de seguridad en el hook consumidor.', S`
const AuthContext = [[createContext]]<{ user: string } | null>(null);

export function useAuth() {
  const ctx = [[useContext]](AuthContext);
  if (!ctx) [[throw]] new Error('Falta AuthProvider');
  return ctx;
}
`, ['useState', 'useEffect', 'return']),
      Q('¿Qué ocurre con los componentes que consumen un Context cuando cambia la referencia del objeto pasado en `value`?', [
        'No se enteran hasta que recargues la página',
        'Todos los componentes que llaman `useContext` de ese contexto se re-renderizan',
        'Solo se re-renderiza el `Provider`',
        'React lanza un error en consola',
      ], 1, 'Cada consumidor suscrito a ese contexto se re-renderiza cuando `value` cambia según `Object.is`, por eso conviene dividir contextos o memoizar `value`.'),
      TIP('En React 19 puedes renderizar `<ThemeContext value={...}>` directamente sin `.Provider`, y leerlo con `use(ThemeContext)` incluso tras un `if` temprano.'),
    ]),

    L('composicion', 'Composición de componentes y Slots', [
      T('<p>Antes de montar un estado global complejo, aprovecha la mejor herramienta de React: la <b>composición</b>. Pasar componentes por <code>children</code> o props nombradas (<i>slots</i> como <code>header</code> o <code>actions</code>) elimina el prop drilling y aisla los re-renders de forma natural.</p>'),
      C(S`
import type { ReactNode } from 'react';

interface PageLayoutProps {
  header: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
}

export function PageLayout({ header, sidebar, children }: PageLayoutProps) {
  return (
    <div className="layout">
      <header>{header}</header>
      {sidebar && <aside>{sidebar}</aside>}
      <main>{children}</main>
    </div>
  );
}

// Uso: el padre decide qué entra en cada hueco sin acoplar PageLayout
export function TasksScreen() {
  return (
    <PageLayout header={<h1>Mis Tareas</h1>} sidebar={<Filters />}>
      <TaskList />
    </PageLayout>
  );
}
`, 'PageLayout.tsx'),
      CMP('Necesitas una cabecera de modal flexible que a veces lleva botón de ayuda, a veces icono o subtítulo. ¿Qué API es más limpia?', S`
<Modal
  title="Borrar"
  showHelpIcon={true}
  helpIconName="question"
  subtitle="Irreversible"
  extraButtonText="Info"
/>
`, S`
<Modal
  header={
    <div className="row">
      <h2>Borrar</h2>
      <HelpButton />
    </div>
  }
>
  <p>Esta acción es irreversible.</p>
</Modal>
`, 'b', 'Los slots con `ReactNode` evitan llenar el componente base de decenas de props booleanas acopladas a cada caso particular.'),
      M('Técnica de composición → cuándo usarla', [
        ['`children`', 'Envolver contenido principal arbitrario (cards, modales, layouts)'],
        ['Slots nombrados (`header`, `footer`)', 'Múltiples áreas fijas personalizables en un contenedor'],
        ['Elevar JSX como `children` de un wrapper con estado', 'Evitar que un árbol pesado se re-renderice cuando cambia el estado del wrapper'],
      ]),
      Q('Tienes `<ColorPickerWrapper><HeavyChart /></ColorPickerWrapper>`. Cuando cambia el estado interno de `ColorPickerWrapper`, ¿por qué `HeavyChart` NO se re-renderiza?', [
        'Porque el elemento `<HeavyChart />` lo creó el padre y `children` conserva la misma referencia entre renders del wrapper',
        'Porque `children` se compila como HTML estático',
        'Porque React ignora cualquier componente dentro de `children`',
        'Porque los wrappers nunca tienen estado propio',
      ], 0, 'Al venir creado desde fuera, `props.children` no cambia de referencia cuando solo cambia el estado local de `ColorPickerWrapper`.'),
    ]),
  ],
};

export default world;
