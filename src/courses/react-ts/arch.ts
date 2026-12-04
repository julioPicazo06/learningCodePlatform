import type { ArchDiagram, ArchEdge, ArchNode } from '../../types';

export const N = (id: string, l: string, e: string, x: number, y: number, c: string, role: string, does: string[], never: string[], extra: Partial<ArchNode> = {}): ArchNode => ({ id, l, e, x, y, c, role, does, never, ...extra });
export const E = (from: string, to: string, l: string, desc: string, dash?: boolean): ArchEdge => ({ from, to, l, desc, dash });

export const archDiagrams: Record<string, ArchDiagram> = {

  'flux-redux': {
    title: 'Flux / Redux Toolkit · Flujo unidireccional',
    intro: 'Escenario: el usuario pulsa "Agregar tarea" en la interfaz.',
    end: 'View → Action → Store/Reducer → State → View. La UI nunca muta el estado directamente.',
    note: '💡 En **Zustand** simplificas el boilerplate, pero la idea central sigue siendo la misma: acciones explícitas + selectores para suscribirte solo a lo que pintas.',
    nodes: [
      N('view', 'View (UI)', '🖼️', 15, 50, '#38bdf8', 'Componente React que pinta el estado actual y dispara acciones.', [
        'Leer slices con `useAppSelector`',
        'Enviar intenciones con `dispatch(action)`',
      ], [
        'Mutar el estado global directamente',
        'Contener lógica de transición de estado',
      ], {
        file: 'TaskToolbar.tsx',
        code: 'const dispatch = useAppDispatch();\nconst count = useAppSelector((s) => s.tasks.items.length);\n<button onClick={() => dispatch(addTask("Leer"))}>+</button>',
      }),
      N('action', 'Action', '📨', 50, 20, '#a78bfa', 'Objeto o creador tipado que describe QUÉ ocurrió.', [
        'Representar un evento de negocio (`tasks/addTask`)',
        'Transportar el payload mínimo necesario',
      ], [
        'Saber cómo se actualiza el estado',
        'Ejecutar código de UI',
      ], {
        sub: 'dispatch / thunk',
        code: '{ type: "tasks/addTask", payload: "Leer" }',
      }),
      N('reducer', 'Store / Reducer', '🧮', 85, 50, '#ff9a3d', 'Única fuente de verdad y función pura de transición.', [
        'Recibir `(state, action)` y calcular el siguiente estado',
        'Garantizar inmutabilidad (vía Immer en Redux Toolkit)',
      ], [
        'Importar componentes React o tocar el DOM',
        'Hacer llamadas `fetch` dentro de un reducer síncrono',
      ], {
        file: 'tasksSlice.ts',
        code: 'reducers: {\n  addTask(state, action: PayloadAction<string>) {\n    state.items.push({ id: crypto.randomUUID(), title: action.payload, done: false });\n  },\n}',
      }),
      N('state', 'State', '📦', 50, 80, '#3ddc97', 'Instantánea inmutable y serializable de la aplicación.', [
        'Almacenar el estado cliente compartido',
        'Notificar a los selectores suscritos cuando cambia',
      ], [
        'Duplicar datos derivados (calcúlalos en selectores)',
        'Guardar instancias no serializables (clases, DOM nodes)',
      ]),
    ],
    edges: [
      E('view', 'action', 'dispatch()', 'La **View** dispara una **Action** tipada tras la interacción del usuario.'),
      E('action', 'reducer', 'procesa', 'El **Store** enruta la **Action** al **Reducer** (o middleware/thunk si requiere trabajo asíncrono).'),
      E('reducer', 'state', 'nuevo State', 'El **Reducer** produce una nueva versión inmutable del **State**.'),
      E('state', 'view', 'selector', 'Los selectores detectan el cambio de referencia y solo los componentes afectados se re-renderizan.', true),
    ],
  },

  'hooks-viewmodel': {
    title: 'Custom Hook como ViewModel · Separación UI / Lógica',
    intro: 'Escenario: el usuario abre la pantalla de tareas y marca una como completada.',
    end: 'El componente solo pinta JSX y delega eventos; el hook coordina estado y servicios.',
    note: '💡 Así puedes probar la UI en Storybook con props estáticas y testear la lógica del hook por separado.',
    nodes: [
      N('view', 'Componente UI', '🖼️', 14, 50, '#38bdf8', 'Vista presentacional enfocada en JSX, estilos y accesibilidad.', [
        'Pintar el estado ya preparado que recibe del hook',
        'Delegar eventos (`onToggle`, `onSubmit`)',
      ], [
        'Llamar a `fetch` directamente en el JSX',
        'Contener reglas complejas de transformación o negocio',
      ], {
        file: 'TaskListView.tsx',
        sub: 'Presentational',
        code: 'export function TaskListView() {\n  const { items, isLoading, toggleTask } = useTasksViewModel();\n  if (isLoading) return <Spinner />;\n  return items.map((t) => <TaskRow key={t.id} item={t} onToggle={toggleTask} />);\n}',
      }),
      N('vm', 'Custom Hook (VM)', '🪝', 50, 50, '#a78bfa', 'ViewModel en React: encapsula estado de pantalla, efectos y handlers.', [
        'Coordinar `useState`, `useEffect` o TanStack Query',
        'Transformar entidades de dominio en datos listos para la UI',
        'Exponer acciones claras y memoizadas si hace falta',
      ], [
        'Devolver JSX directamente',
        'Conocer clases CSS o detalles de layout',
      ], {
        file: 'useTasksViewModel.ts',
        sub: 'ViewModel',
        code: 'export function useTasksViewModel(service = taskService) {\n  const [tasks, setTasks] = useState<Task[]>([]);\n  const toggleTask = async (id: string) => { /* llama service y actualiza */ };\n  return { items: tasks.map(toTaskItemVM), toggleTask };\n}',
      }),
      N('service', 'Servicio / API', '🌐', 86, 50, '#3ddc97', 'Capa de comunicación externa y validación de contratos.', [
        'Ejecutar peticiones HTTP (`fetch`)',
        'Validar DTOs con Zod y mapear errores',
      ], [
        'Importar React o usar hooks',
        'Guardar estado visual (modales, inputs)',
      ], {
        file: 'taskService.ts',
        code: 'export const taskService = {\n  async list(): Promise<Task[]> {\n    const res = await fetch("/api/tasks");\n    return taskListSchema.parse(await res.json());\n  },\n};',
      }),
    ],
    edges: [
      E('view', 'vm', 'evento', 'El **Componente UI** llama un handler del **Custom Hook** (p. ej. `toggleTask(id)`).'),
      E('vm', 'service', 'solicita', 'El **Custom Hook** invoca al **Servicio** para leer o persistir datos.'),
      E('service', 'vm', 'datos / error', 'El **Servicio** devuelve entidades tipadas (validadas con Zod) o lanza un error.', true),
      E('vm', 'view', 'estado listo', 'El **Custom Hook** actualiza el estado React y devuelve el ViewModel actualizado a la vista.', true),
    ],
  },

  'server-state': {
    title: 'Server State · TanStack Query',
    intro: 'Escenario: dos componentes montados necesitan la lista de tareas al mismo tiempo.',
    end: 'Caché compartida, deduplicación automática y UI siempre reactiva sin reducers manuales.',
    note: '💡 En TanStack Query v5, `staleTime` decide cuándo el dato necesita revalidarse y `gcTime` cuánto dura en memoria sin suscriptores.',
    nodes: [
      N('comp', 'Componente', '⚛️', 13, 50, '#38bdf8', 'Consume datos remotos declarativamente mediante `useQuery` / `useMutation`.', [
        'Suscribirse por `queryKey` (`["tasks"]`)',
        'Pintar estados `isPending`, `isError` y `data`',
      ], [
        'Duplicar la respuesta en un `useState` local',
        'Gestionar manualmente flags `isFetching` globales',
      ], {
        file: 'TasksPage.tsx',
        code: 'const { data, isPending } = useQuery({\n  queryKey: ["tasks"],\n  queryFn: fetchTasks,\n  staleTime: 30_000,\n});',
      }),
      N('cache', 'QueryCache', '🗄️', 42, 24, '#e6c34a', 'Almacén en memoria indexado por `queryKey`.', [
        'Servir datos cacheados al instante (stale-while-revalidate)',
        'Deduplicar peticiones simultáneas con la misma clave',
        'Invalidar y revalidar tras una mutación',
      ], [
        'Guardar estado puramente local de formularios o modales',
        'Inventar datos sin una `queryFn`',
      ], {
        sub: 'QueryClient',
      }),
      N('fetcher', 'queryFn / fetcher', '🔌', 62, 76, '#a78bfa', 'Función asíncrona que obtiene, valida y transforma la respuesta.', [
        'Pasar `signal` de `AbortController` a `fetch`',
        'Lanzar error si `!res.ok` (fetch no rechaza en 404/500)',
        'Validar el JSON con Zod',
      ], [
        'Tragarse errores devolviendo `null` en silencio',
        'Tocar estado de componentes React',
      ], {
        file: 'fetchTasks.ts',
        code: 'async function fetchTasks({ signal }: QueryFunctionContext): Promise<Task[]> {\n  const res = await fetch("/api/tasks", { signal });\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  return taskListSchema.parse(await res.json());\n}',
      }),
      N('api', 'API Remota', '🌐', 88, 50, '#3ddc97', 'Fuente real de verdad en el servidor.', [
        'Responder JSON y códigos HTTP semánticos',
        'Recibir mutaciones POST/PATCH/DELETE',
      ], [
        'Conocer cómo cachea el cliente',
      ]),
    ],
    edges: [
      E('comp', 'cache', 'useQuery(key)', 'El **Componente** solicita la `queryKey` `["tasks"]` al **QueryCache**.'),
      E('cache', 'comp', 'hit inmediato', 'Si hay datos previos en **QueryCache**, se muestran al instante mientras se decide si revalidar.', true),
      E('cache', 'fetcher', 'dispara queryFn', 'Si no hay caché o está *stale*, el **QueryCache** ejecuta una única **queryFn** (deduplicada).'),
      E('fetcher', 'api', 'HTTP GET', 'El **fetcher** consulta la **API** con soporte de cancelación (`signal`) y valida la respuesta.'),
      E('api', 'cache', 'actualiza caché', 'Los datos frescos entran al **QueryCache** y notifican a todos los componentes suscritos.', true),
    ],
  },

  'feature-sliced': {
    title: 'Feature-Sliced Design (FSD) · Regla de dependencias',
    intro: 'Escenario: organizas una app escalable por dominio y funcionalidad.',
    end: 'Cada capa solo puede importar de capas inferiores. Nunca hacia arriba ni entre slices hermanos.',
    note: '💡 FSD evita el espagueti de imports cruzados: si dos *features* necesitan algo en común, baja a `entities` o `shared` o compónelas en `pages`.',
    nodes: [
      N('app', 'app', '🚀', 20, 18, '#ff5470', 'Capa raíz: inicialización, providers globales, estilos base y router.', [
        'Configurar `QueryClientProvider`, tema y rutas globales',
        'Importar desde `pages`, `features`, `entities` y `shared`',
      ], [
        'Contener lógica de negocio específica de un slice',
        'Ser importada por cualquier otra capa',
      ], {
        sub: 'Capa 1 (superior)',
        file: 'src/app/App.tsx',
      }),
      N('pages', 'pages', '📄', 52, 26, '#ff9a3d', 'Páginas completas que ensamblan bloques y features para cada ruta.', [
        'Componer layouts, widgets y `features`',
        'Leer parámetros de ruta y pasarlos hacia abajo',
      ], [
        'Importar de `app`',
        'Importar otra página hermana directamente',
      ], {
        sub: 'Capa 2',
        file: 'src/pages/tasks/TasksPage.tsx',
      }),
      N('features', 'features', '⚡', 84, 38, '#e6c34a', 'Interacciones con valor para el usuario (`create-task`, `toggle-task`).', [
        'Encapsular UI de la acción + mutación/lógica asociada',
        'Exponer API pública vía `index.ts` (barrel)',
      ], [
        'Importar de otra `feature` hermana',
        'Importar de `pages` o `app`',
      ], {
        sub: 'Capa 3',
        file: 'src/features/toggle-task/index.ts',
      }),
      N('entities', 'entities', '📦', 50, 66, '#a78bfa', 'Modelos del negocio (`task`, `user`) con sus tipos, schemas y UI básica.', [
        'Definir esquemas Zod, tipos TS y tarjetas simples (`TaskCard`)',
        'Ser reutilizada por múltiples `features`',
      ], [
        'Importar de `features`, `pages` o `app`',
        'Acoplarse a acciones específicas de una pantalla',
      ], {
        sub: 'Capa 4',
        file: 'src/entities/task/model.ts',
      }),
      N('shared', 'shared', '🧰', 18, 82, '#3ddc97', 'Base reutilizable agnóstica al negocio: UI kit, cliente HTTP, helpers.', [
        'Proveer componentes base (`Button`, `Modal`), `apiClient` y utilidades',
        'Servir a cualquier capa superior',
      ], [
        'Importar nada de `entities`, `features`, `pages` o `app`',
        'Conocer reglas específicas de dominio (tareas, usuarios)',
      ], {
        sub: 'Capa 5 (base)',
        file: 'src/shared/ui/Button.tsx',
      }),
    ],
    edges: [
      E('app', 'pages', 'enruta', '**app** configura providers globales y conecta cada ruta con su **page**.'),
      E('pages', 'features', 'compone', 'Una **page** ensambla varias **features** independientes sin que se conozcan entre sí.'),
      E('features', 'entities', 'usa modelo', 'Cada **feature** opera sobre tipos y vistas básicas de **entities**.'),
      E('entities', 'shared', 'usa base', '**entities** consume utilidades, UI genérica y cliente HTTP desde **shared**.'),
      E('pages', 'shared', 'atajo permitido', 'Cualquier capa superior puede importar directo de **shared** (siempre hacia abajo).', true),
    ],
  },

  'clean-frontend': {
    title: 'Clean Architecture en Frontend · Dependencias hacia el dominio',
    intro: 'Escenario: la UI pide completar una tarea sin saber si vive en REST, GraphQL o localStorage.',
    end: 'El Dominio (UseCases + contratos) permanece puro, sin importar React ni detalles HTTP.',
    note: '💡 En frontend, los **Hooks** actúan como puente de presentación entre los componentes React y los **Casos de Uso** puros.',
    nodes: [
      N('ui', 'UI (React)', '🖼️', 10, 50, '#38bdf8', 'Componentes React que renderizan JSX y capturan eventos.', [
        'Mostrar estado y errores amigables',
        'Reenviar eventos del usuario al hook',
      ], [
        'Importar casos de uso complejos con lógica de red',
        'Llamar `fetch` o `localStorage` directo',
      ], {
        sub: 'Presentation',
        file: 'TaskCard.tsx',
      }),
      N('hooks', 'Hooks / Pres.', '🪝', 37, 24, '#a78bfa', 'Adaptadores de presentación entre React y el dominio.', [
        'Gestionar ciclo de vida React (`useMutation`, estado local)',
        'Invocar UseCases y adaptar errores para la vista',
      ], [
        'Construir URLs HTTP o parsear DTOs crudos',
        'Contener reglas de negocio invariantes',
      ], {
        sub: 'Presentation',
        file: 'useCompleteTask.ts',
      }),
      N('usecase', 'UseCases', '⚙️', 37, 78, '#e6c34a', 'Reglas y flujos de negocio puros en TypeScript sin React.', [
        'Validar reglas (p. ej. no completar tarea archivada)',
        'Depender solo de interfaces/contratos (`TaskRepository`)',
      ], [
        'Importar `react`, `axios` o `window`',
        'Conocer el formato exacto del backend (DTOs)',
      ], {
        sub: 'Domain',
        file: 'completeTask.ts',
        code: 'export const completeTask = (repo: TaskRepository) => async (id: string) => {\n  const task = await repo.findById(id);\n  if (task.archived) throw new Error("Archived");\n  return repo.save({ ...task, done: true });\n};',
      }),
      N('repo', 'Repo / Adapters', '🔌', 64, 50, '#ff9a3d', 'Implementa el contrato del dominio traduciendo DTO ↔ Entidad.', [
        'Implementar `TaskRepository`',
        'Validar respuestas con Zod y mapear a entidades puras',
      ], [
        'Mezclar reglas de negocio de UI',
        'Exponer DTOs crudos del backend hacia arriba',
      ], {
        sub: 'Infrastructure',
        file: 'httpTaskRepo.ts',
      }),
      N('api', 'API / Storage', '🌐', 90, 50, '#3ddc97', 'Servicios externos: API REST, GraphQL, IndexedDB o localStorage.', [
        'Persistir y entregar datos externos',
      ], [
        'Importar lógica de la aplicación',
      ], {
        sub: 'External',
      }),
    ],
    edges: [
      E('ui', 'hooks', 'evento', 'La **UI** reporta el clic al **Hook de presentación**.'),
      E('hooks', 'usecase', 'ejecuta()', 'El **Hook** invoca el **UseCase** pasando los datos necesarios.'),
      E('usecase', 'repo', 'usa contrato', 'El **UseCase** llama al **Repositorio** a través de una interfaz (`TaskRepository`).'),
      E('repo', 'api', 'HTTP / Storage', 'El **Adapter** consulta la **API**, valida DTOs con Zod y devuelve entidades de dominio.'),
      E('hooks', 'ui', 'actualiza UI', 'El **Hook** entrega el nuevo estado a la **UI** para su re-render.', true),
    ],
  },
};
