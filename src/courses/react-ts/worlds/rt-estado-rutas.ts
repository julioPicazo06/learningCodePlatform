import type { World } from '../../../types';
import { A, BUG, C, CMP, F, L, O, Q, S, SORT, T, TIP, W } from '../../helpers';

const world: World = {
  id: 'rt-estado-rutas',
  emoji: '🧭',
  color: '#22d3ee',
  level: 'Avanzado',
  title: 'Estado, Datos y Rutas',
  desc: 'Estado local vs global vs servidor, Flux/Redux Toolkit y Zustand, TanStack Query, React Router con lazy loading y React Hook Form + Zod.',
  lessons: [

    L('tipos-de-estado', 'Estado local vs global vs de servidor', [
      T('<p>Uno de los mayores errores en React es meter <b>todo</b> en un store global. Antes de elegir herramienta, clasifica la naturaleza del dato:</p><ul><li><b>Estado local de UI</b>: pertenece a un componente o sus hijos directos (ej. modal abierto, texto de búsqueda).</li><li><b>Estado global de cliente</b>: compartido entre pantallas (tema, sesión actual, preferencias).</li><li><b>Estado de servidor</b>: copia cacheada de datos remotos que viven en una base de datos externa (se vuelve obsoleta, requiere reintentos e invalidación).</li></ul>'),
      C(S`
// 1) Local: vive junto al componente
const [isFilterOpen, setIsFilterOpen] = useState(false);

// 2) Global de cliente: preferencia compartida entre vistas
const sidebarOpen = useUiStore((s) => s.sidebarOpen);

// 3) Server state: caché remota sincronizada con la API
const { data: tasks = [], isPending } = useQuery({
  queryKey: ['tasks'],
  queryFn: fetchTasks,
});
`, 'StateBoundaries.tsx'),
      SORT('Clasifica cada dato en el tipo de estado más adecuado:', ['Local de UI', 'Global de cliente', 'Server State'], [
        ['Si un acordeón específico está expandido o cerrado', 0],
        ['Lista de tareas obtenida de `GET /api/tasks`', 2],
        ['Idioma o tema claro/oscuro elegido en toda la app', 1],
        ['Contenido del carrito de compra antes de enviarlo', 1],
        ['Detalle de un proyecto cargado desde `/api/projects/7`', 2],
      ]),
      Q('¿Por qué copiar datos de una API REST manualmente dentro de Redux con `isLoading` + `useEffect` suele ser mala idea hoy?', [
        'Porque Redux no soporta arrays de objetos',
        'Porque terminas reimplementando caché, deduplicación, cancelación, reintentos y revalidación que una librería de server state ya resuelve',
        'Porque `useEffect` no permite hacer peticiones `GET`',
        'Porque React elimina el estado global al cambiar de ruta',
      ], 1, 'El server state no es tuyo: pertenece al servidor y necesita caducidad (*staleness*), caché e invalidación automática.'),
      TIP('Antes de crear cualquier estado, pregúntate: *¿puedo derivar esto directamente de otro estado o de la URL durante el render?* Menos estado = menos bugs.'),
    ]),

    L('flux-redux-zustand', 'Flux, Redux Toolkit y Zustand', [
      T('<p>Cuando sí necesitas estado global de cliente complejo, el patrón <b>Flux</b> impone un flujo unidireccional predecible: <code>View → Action → Store/Reducer → State → View</code>. <b>Redux Toolkit (RTK)</b> reduce el boilerplate clásico e incluye Immer; <b>Zustand</b> ofrece un store minimalista basado en hooks sin necesidad de <code>Provider</code>.</p><p>Recorre el diagrama paso a paso:</p>'),
      A('flux-redux'),
      C(S`
import { create } from 'zustand';

interface PreferencesStore {
  compactMode: boolean;
  toggleCompactMode: () => void;
}

export const usePreferencesStore = create<PreferencesStore>((set) => ({
  compactMode: false,
  toggleCompactMode: () => set((s) => ({ compactMode: !s.compactMode })),
}));

// En el componente: suscríbete solo al campo que usas
export function DensityBadge() {
  const compactMode = usePreferencesStore((s) => s.compactMode);
  return <span>{compactMode ? 'Compacto' : 'Cómodo'}</span>;
}
`, 'preferencesStore.ts', 'ts'),
      CMP('En Zustand, un componente solo necesita mostrar `items.length`. ¿Qué suscripción evita re-renders inútiles?', S`
const count = useTaskUiStore((state) => state.items.length);
return <span>{count}</span>;
`, S`
const store = useTaskUiStore();
return <span>{store.items.length}</span>;
`, 'a', 'Llamar `useTaskUiStore()` sin selector suscribe al componente a *cualquier* cambio del store; un selector granular solo dispara re-render cuando cambia `items.length`.'),
      Q('¿Por qué en Redux Toolkit (`createSlice`) puedes escribir `state.items.push(task)` dentro de un reducer sin romper la inmutabilidad?', [
        'Porque RTK usa **Immer** internamente para convertir mutaciones aparentes sobre un borrador en un nuevo estado inmutable',
        'Porque Redux dejó de requerir estado inmutable en React 18',
        'Porque `push` en TypeScript no muta arrays',
        'Porque `createSlice` guarda el estado en `localStorage`',
      ], 0, 'Immer envuelve `state` en un `Proxy` (`Draft`) y genera una copia estructuralmente compartida e inmutable al salir del reducer.'),
    ]),

    L('tanstack-query', 'Server State con TanStack Query', [
      T('<p><b>TanStack Query (v5)</b> gestiona tus peticiones asíncronas como una caché viva indexada por <code>queryKey</code>: deduplica llamadas idénticas, muestra datos previos mientras revalida en segundo plano e invalida consultas tras una mutación.</p><p>Explora primero su flujo en el diagrama:</p>'),
      A('server-state'),
      T('<p>Ahora prueba distintas estrategias de caché en el simulador para comparar latencia y frescura de los datos:</p>'),
      W('cache'),
      C(S`
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, fetchTasks } from '../api/tasks';

export function useTasksData() {
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    queryKey: ['tasks'],
    queryFn: ({ signal }) => fetchTasks(signal),
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  return { tasksQuery, addMutation };
}
`, 'useTasksData.ts', 'ts'),
      F('Completa la consulta e invalidación de caché en TanStack Query v5.', S`
const queryClient = useQueryClient();

const { data } = useQuery({
  [[queryKey]]: ['tasks'],
  [[queryFn]]: fetchTasks,
});

const mutation = useMutation({
  mutationFn: createTask,
  onSuccess: () => queryClient.[[invalidateQueries]]({ queryKey: ['tasks'] }),
});
`, ['mutationKey', 'refetchInterval', 'clear']),
      Q('En TanStack Query v5, ¿qué diferencia hay entre `staleTime` y `gcTime`?', [
        'Son sinónimos; `gcTime` se eliminó en v5',
        '`staleTime` borra el caché del navegador y `gcTime` controla el timeout HTTP',
        '`staleTime` indica cuánto tiempo un dato se considera fresco sin revalidar; `gcTime` cuánto tiempo permanece en memoria tras quedar sin suscriptores',
        '`gcTime` solo aplica a `useMutation`',
      ], 2, 'Mientras está dentro de `staleTime` no hace refetch automático; tras desmontarse todos los consumidores, espera `gcTime` antes de recolectarse de memoria.'),
    ]),

    L('routing-splitting', 'Routing con React Router y Code Splitting', [
      T('<p>Con <b>React Router</b> mapeas URLs a vistas declarativas (rutas anidadas, parámetros dinámicos <code>:taskId</code>, navegación con <code>&lt;Link&gt;</code>). Para no descargar toda la aplicación en el primer segundo, combina rutas con <code>React.lazy</code> y <code>Suspense</code> (<i>code splitting</i>).</p>'),
      C(S`
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Link, RouterProvider } from 'react-router-dom';

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <nav>
        <Link to="/tasks">Tareas</Link>
        <Link to="/analytics">Analítica</Link>
      </nav>
    ),
  },
  {
    path: '/analytics',
    element: (
      <Suspense fallback={<p>Cargando analítica...</p>}>
        <AnalyticsPage />
      </Suspense>
    ),
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
`, 'router.tsx'),
      O('Ordena lo que ocurre cuando el usuario navega por primera vez hacia una ruta cargada con `React.lazy`.', [
        'El usuario pulsa `<Link to="/analytics">`',
        'React Router cambia la ruta sin recargar la página',
        'Suspense muestra el `fallback` mientras Vite descarga el chunk JS de esa ruta',
        'El módulo termina de cargar y React renderiza `<AnalyticsPage />`',
      ], false),
      BUG('Al hacer clic en el enlace se pierde todo el estado de React y se recarga el HTML entero. ¿Qué línea provoca esa recarga completa?', S`
import { Link } from 'react-router-dom';

export function Navbar() {
  return (
    <nav>
      <a href="/tasks">Mis tareas</a>
    </nav>
  );
}
`, 6, 'Una etiqueta `<a href="...">` dispara navegación nativa del navegador y recarga la SPA entera. En rutas internas usa `<Link to="/tasks">` (o `NavLink`).'),
      Q('¿Qué beneficio directo aporta `const AdminPage = lazy(() => import("./AdminPage"))` en un build de Vite?', [
        'Convierte `AdminPage` en código síncrono dentro de `main.js`',
        'Separa `AdminPage` en un chunk independiente que solo se descarga si alguien entra en esa ruta',
        'Evita escribir props tipadas en `AdminPage`',
        'Desactiva el cacheo HTTP del navegador',
      ], 1, 'El code splitting reduce el JavaScript inicial descargado y acelera el arranque (*Time to Interactive*).'),
    ]),

    L('rhf-zod', 'Formularios escalables con React Hook Form + Zod', [
      T('<p>Controlar 15 inputs con 15 <code>useState</code> provoca re-renders en cada pulsación y lógica de validación repetida. <b>React Hook Form (RHF)</b> registra los inputs mediante refs (sin re-renders innecesarios al teclear) y usa <b>Zod</b> vía <code>zodResolver</code> para validar y tipar el envío.</p>'),
      C(S`
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const taskFormSchema = z.object({
  title: z.string().min(3, 'Mínimo 3 caracteres'),
  estimateMin: z.coerce.number().int().positive('Debe ser mayor que 0'),
});

type TaskFormInput = z.infer<typeof taskFormSchema>;

export function TaskForm({ onSubmitTask }: { onSubmitTask: (v: TaskFormInput) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmitTask)}>
      <input {...register('title')} placeholder="Título" />
      {errors.title && <span role="alert">{errors.title.message}</span>}
      <input type="number" {...register('estimateMin')} />
      <button disabled={isSubmitting}>Guardar</button>
    </form>
  );
}
`, 'TaskForm.tsx'),
      F('Conecta `useForm` con el esquema Zod mediante `zodResolver` y protege el envío.', S`
const { register, [[handleSubmit]], formState: { errors } } = useForm<TaskFormInput>({
  [[resolver]]: zodResolver(taskFormSchema),
});
`, ['onSubmit', 'validator', 'schema']),
      CMP('¿Qué implementación escala mejor al crecer a 12 campos con reglas de validación compartidas con el backend?', S`
const [title, setTitle] = useState('');
const [email, setEmail] = useState('');
const [err, setErr] = useState('');
const submit = (e: FormEvent) => {
  e.preventDefault();
  if (title.length < 3 || !email.includes('@')) setErr('Inválido');
};
`, S`
const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
  resolver: zodResolver(formSchema),
});
`, 'b', 'RHF evita re-renders por tecla y `zodResolver` reutiliza exactamente el mismo esquema Zod que valida tu dominio o API.'),
      Q('¿Por qué React Hook Form genera muchos menos re-renders mientras el usuario escribe que los inputs controlados clásicos con `useState`?', [
        'Porque conecta los inputs mediante refs no controladas y solo re-renderiza cuando cambian errores, estado de envío o valores observados',
        'Porque ejecuta `React.memo` sobre todo el documento HTML',
        'Porque desactiva el envío nativo de formularios',
        'Porque guarda los caracteres directamente en `sessionStorage`',
      ], 0, 'Al apoyarse en referencias del DOM en vez de actualizar estado en cada `onChange`, teclear resulta prácticamente gratuito.'),
    ]),
  ],
};

export default world;
