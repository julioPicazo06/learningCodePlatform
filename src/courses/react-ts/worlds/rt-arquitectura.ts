import type { World } from '../../../types';
import { A, BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W } from '../../helpers';

const world: World = {
  id: 'rt-arquitectura',
  emoji: '🏰',
  color: '#ff9a3d',
  level: 'Experto',
  title: 'Torre de Arquitecturas',
  desc: 'Desacoplamiento UI/lógica/datos, hooks como ViewModel, Feature-Sliced Design, Clean Frontend, monorepos pnpm y matriz de decisión.',
  lessons: [

    L('porque-arquitectura', '¿Por qué arquitectura en el frontend?', [
      T('<p>Una arquitectura no existe para presumir de carpetas: existe para que cambiar una API, rediseñar una pantalla o incorporar a alguien al equipo no rompa toda la app.</p><p>Cuando mezclas JSX, peticiones <code>fetch</code>, formateo de fechas y reglas de negocio en un mismo componente de 600 líneas aparece el <b>alto acoplamiento</b>: imposible de testear sin montar media aplicación y frágil ante cualquier cambio.</p>'),
      C(S`
// ❌ Acoplado: UI + HTTP + transformación + reglas en el mismo sitio
// ✅ Desacoplado: cada capa tiene una única responsabilidad clara

// 1. Dominio/regla pura (sin React)
export const isOverdue = (dueIso: string, now = Date.now()) => Date.parse(dueIso) < now;

// 2. Servicio / Data (habla con HTTP y valida con Zod)
export async function fetchTasks(): Promise<Task[]> { /* ... */ return []; }

// 3. Hook de presentación (conecta datos con UI)
export function useTasksScreen() { /* ... */ }

// 4. Componente UI (solo renderiza y delega eventos)
export function TasksView({ items }: { items: TaskViewModel[] }) { /* ... */ return null; }
`, 'Separation.tsx'),
      M('Responsabilidad → capa donde pertenece', [
        ['Pintar botones, estilos y atributos ARIA', 'Componente UI (Presentación)'],
        ['Orquestar estado de pantalla y handlers', 'Custom Hook / ViewModel'],
        ['Validar DTOs JSON y hacer peticiones HTTP', 'Servicio / Repositorio (Data)'],
        ['Reglas puras independientes del framework', 'Dominio / Casos de uso'],
      ]),
      SORT('Separa cada pieza de código en su capa natural:', ['UI / JSX 🖼️', 'Lógica / Datos ⚙️'], [
        ['`<button disabled={isSaving}>Guardar</button>`', 0],
        ['Validar el JSON de respuesta con `taskSchema.parse(raw)`', 1],
        ['Calcular el total pendiente tras aplicar un descuento', 1],
        ['Aplicar clases Tailwind o atributos `aria-live="polite"`', 0],
      ]),
      Q('¿Cuál es la señal más clara de que un componente React tiene demasiado acoplamiento?', [
        'Usa TypeScript estricto con interfaces para sus props',
        'Recibe un callback `onSubmit` por props',
        'Para testear si muestra un texto de error debes mockear `fetch`, el router, `localStorage` y un store global a la vez',
        'Tiene menos de 40 líneas y usa un `Fragment`',
      ], 2, 'Cuantas más infraestructuras externas necesites simular para probar una vista, más mezcladas están las responsabilidades.'),
    ]),

    L('hooks-viewmodel', 'Presentacionales vs Contenedores y Hooks como ViewModel', [
      T('<p>Antiguamente se separaban componentes <i>Presentational</i> (solo JSX) y <i>Container</i> (wrappers con clases que cargaban datos). En React moderno, los <b>Custom Hooks funcionan como ViewModel</b>: conectan servicios o TanStack Query y entregan al componente estado ya formateado y handlers listos para usar.</p><p>Observa la comunicación bidireccional limpia en el diagrama:</p>'),
      A('hooks-viewmodel'),
      C(S`
// ViewModel hook (testeable con renderHook e inyección opcional de servicio)
export function useTasksViewModel(service = taskService) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending'>('all');

  const visibleItems = useMemo(
    () => tasks
      .filter((t) => (filter === 'pending' ? !t.done : true))
      .map((t) => ({ id: t.id, label: t.title.toUpperCase(), done: t.done })),
    [tasks, filter],
  );

  return { visibleItems, filter, setFilter, reload: async () => setTasks(await service.list()) };
}

// Vista presentacional: tonta, reutilizable y predecible
export function TaskListView({ items, onFilter }: { items: TaskItemVM[]; onFilter: (f: 'all' | 'pending') => void }) {
  return <button onClick={() => onFilter('pending')}>Solo pendientes ({items.length})</button>;
}
`, 'TaskListVM.tsx'),
      CMP('¿Qué componente resulta más fácil de mantener, previsualizar y probar?', S`
export function OrdersScreen() {
  const { rows, isPending } = useOrdersViewModel();
  return <OrdersList rows={rows} isPending={isPending} />;
}
`, S`
export function OrdersScreen() {
  const [orders, setOrders] = useState<OrderDto[]>([]);
  useEffect(() => {
    fetch('/api/orders').then((r) => r.json()).then(setOrders);
  }, []);
  return <ul>{orders.map((o) => <li key={o.id}>{o.total_cents / 100} €</li>)}</ul>;
}
`, 'a', 'Separar `useOrdersViewModel` (datos + conversión de céntimos a formato de vista) de `OrdersList` permite testear ambos mundos de forma aislada.'),
      Q('¿Qué ventaja inmediata te da dejar `OrdersList` como componente puramente presentacional?', [
        'No necesita prop `key` al renderizar listas',
        'Puedes renderizarlo en tests o Storybook pasando props estáticas sin simular APIs ni hooks de red',
        'Evita usar TypeScript en las props',
        'Ejecuta automáticamente las peticiones `fetch` más rápido',
      ], 1, 'Un componente presentacional es casi determinista: mismas props → mismo JSX, sin dependencias de red ni efectos ocultos.'),
    ]),

    L('feature-sliced', 'Feature-Sliced Design (FSD)', [
      T('<p>Cuando una app crece, organizar por tipo técnico (<code>components/</code>, <code>hooks/</code>, <code>services/</code>) acaba mezclando todo. <b>Feature-Sliced Design (FSD)</b> agrupa por negocio en capas verticales ordenadas de arriba a abajo: <code>app → pages → features → entities → shared</code>.</p><p>Regla sagrada: <b>un módulo solo puede importar de capas estrictamente inferiores</b> y nunca de otro slice de su misma capa.</p>'),
      A('feature-sliced'),
      C(`src/
├── app/           # Providers globales, estilos raíz, router
├── pages/         # Composición por ruta (TasksPage, SettingsPage)
├── features/      # Acciones de usuario (create-task/, toggle-task/)
├── entities/      # Modelos de negocio y UI básica (task/, user/)
└── shared/        # UI kit genérico, apiClient, utilidades (sin negocio)`, 'Estructura FSD', 'plain'),
      SORT('Ubica cada módulo en la capa FSD correspondiente:', ['app / pages', 'features', 'entities / shared'], [
        ['`QueryClientProvider` y configuración global del router', 0],
        ['Slice `toggle-task` con su botón y mutación', 1],
        ['Esquema Zod de `Task` y `<TaskBadge />`', 2],
        ['Componente genérico `<Modal />` y cliente HTTP base', 2],
        ['Slice `filter-tasks` con barra de búsqueda', 1],
      ]),
      BUG('Este archivo viola la regla de dependencias de Feature-Sliced Design. ¿Qué línea rompe la arquitectura?', S`
// src/entities/task/model/taskHelpers.ts
import { useAuthSession } from '@/features/auth';

export function formatTaskTitle(title: string): string {
  return title.trim();
}
`, 2, 'La capa `entities` es inferior a `features`, por lo tanto NO puede importar desde `features/auth`. Las dependencias siempre apuntan hacia abajo.'),
      Q('En FSD, ¿puede `src/features/create-task` importar directamente desde `src/features/filter-tasks`?', [
        'No: son slices hermanos en la misma capa; compónelos en `pages` o comparte modelos vía `entities`/`shared`',
        'Sí, siempre que usen `import type`',
        'Sí, porque ambos viven dentro de `src/features`',
        'Solo si usan Redux Toolkit',
      ], 0, 'Evitar acoplamientos horizontales entre features permite borrar o refactorizar una feature sin romper otras.'),
    ]),

    L('clean-frontend', 'Clean Architecture en Frontend', [
      T('<p><b>Clean Architecture</b> blinda el núcleo de tu negocio frente a cambios de librería o backend. Las dependencias apuntan hacia el dominio: la UI llama a hooks de presentación, los hooks invocan <b>UseCases</b> en TypeScript puro, y los UseCases hablan con <b>interfaces de repositorio</b> implementadas por adaptadores externos.</p>'),
      A('clean-frontend'),
      C(S`
// Domain: entidad + contrato (port) + caso de uso puro (cero React, cero fetch)
export interface Task { id: string; title: string; archived: boolean; done: boolean }

export interface TaskRepository {
  findById(id: string): Promise<Task>;
  save(task: Task): Promise<Task>;
}

export function createCompleteTaskUseCase(repo: TaskRepository) {
  return async (id: string): Promise<Task> => {
    const task = await repo.findById(id);
    if (task.archived) throw new Error('No puedes completar una tarea archivada');
    return repo.save({ ...task, done: true });
  };
}
`, 'CompleteTaskUseCase.ts', 'ts'),
      BUG('Este UseCase de dominio rompe la regla de la dependencia de Clean Architecture. ¿Qué línea es la culpable?', S`
// src/domain/usecases/completeTask.ts
import { useState } from 'react';
import type { TaskRepository } from '../ports/TaskRepository';

export function runCompleteTask(repo: TaskRepository, id: string) {
  return repo.saveDone(id);
}
`, 2, 'El dominio nunca debe importar `react` (`useState`) ni librerías HTTP: debe ser TypeScript puro independiente del framework.'),
      O('Ordena las capas de Clean Frontend desde la más externa (cercana al navegador) hasta el núcleo del dominio.', [
        '1. Componentes UI React (JSX / Eventos)',
        '2. Hooks de presentación / TanStack Query',
        '3. Casos de uso (UseCases) + Interfaces de Repositorio',
        '4. Entidades puras de Dominio',
      ], false),
      Q('¿Qué ventaja directa aporta que el UseCase dependa de la interfaz `TaskRepository` en vez de llamar a `fetch` directamente?', [
        'Hace que Vite compile sin archivo `tsconfig.json`',
        'Elimina la necesidad de usar promesas `async/await`',
        'Puedes testear toda la lógica de negocio con un repositorio falso en memoria y cambiar REST por GraphQL o IndexedDB sin tocar el dominio',
        'Reduce automáticamente el tamaño del CSS final',
      ], 2, 'Aplicar Inversión de Dependencias desacopla las reglas de negocio del mecanismo concreto de transporte o almacenamiento.'),
    ]),

    L('monorepos-pnpm', 'Monorepos con pnpm workspaces', [
      T('<p>Cuando mantienes varias apps (por ejemplo <code>apps/web</code> y <code>apps/admin</code>) que comparten UI kit, esquemas Zod o cliente HTTP, un <b>monorepo con pnpm workspaces</b> evita duplicar paquetes y mantiene un grafo de dependencias limpio (un <b>DAG sin ciclos</b>).</p><p>Resuelve las dependencias circulares o prohibidas en el validador de módulos:</p>'),
      W('modules'),
      C(S`
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
`, 'pnpm-workspace.yaml', 'yaml'),
      F('Completa el patrón de carpetas en `pnpm-workspace.yaml` y la referencia interna en `package.json`.', S`
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - '[[packages/*]]'

# apps/web/package.json -> dependencies
{
  "@tareas/ui": "[[workspace:*]]"
}
`, ['libs/*', 'latest', 'file:../ui']),
      Q('En un monorepo con pnpm, ¿qué indica `"@tareas/ui": "workspace:*"` dentro de `apps/web/package.json`?', [
        'Que descargará la última versión publicada en el registro público de npm',
        'Que `pnpm` enlazará directamente el paquete local `@tareas/ui` del propio repositorio',
        'Que ese paquete solo se instala en Windows y macOS',
        'Que es una dependencia opcional ignorada en producción',
      ], 1, 'El protocolo `workspace:*` enlaza paquetes internos del monorepo localmente y valida sus tipos en tiempo real sin publicar nada.'),
    ]),

    L('elegir-arquitectura', 'Cómo elegir arquitectura y gestión de estado', [
      T('<p>No existe una arquitectura universal: aplicar Clean Architecture + Redux + Monorepo a un MVP de tres pantallas frena al equipo; dejar crecer un SaaS de cincuenta pantallas sin límites ni server-state lo vuelve inmantenible.</p><p>Responde las preguntas del asistente interactivo para ver qué arquitectura encaja mejor según tu proyecto:</p>'),
      W('decider-react'),
      C(S`
type ProjectProfile = 'mvp' | 'data-heavy-app' | 'large-multi-team';

export const architectureGuide: Record<ProjectProfile, string> = {
  'mvp': 'React + useState/Context + módulos simples por carpeta',
  'data-heavy-app': 'Feature-Sliced ligero + TanStack Query + React Hook Form/Zod + Zustand mínimo',
  'large-multi-team': 'Monorepo pnpm + FSD/Clean por features + TanStack Query + RTK/Zustand + CI estricto',
};
`, 'decision-matrix.ts', 'ts'),
      M('Escenario de proyecto → arquitectura recomendada', [
        ['Landing interactiva o prototipo pequeño', 'Componentes simples + `useState` + composición'],
        ['Dashboard SaaS lleno de llamadas a API y caché', 'TanStack Query + Hooks ViewModel + FSD ligero'],
        ['Suite con web pública, panel admin y UI compartida', 'Monorepo pnpm workspaces + paquetes internos + FSD/Clean'],
        ['Editor offline complejo con historial undo/redo cliente', 'Reducer / Redux Toolkit o Zustand bien tipado'],
      ]),
      Q('Construyes un panel interno con 15 vistas que leen y editan datos de una API REST, y solo compartes el tema visual entre pantallas. ¿Cuál es el combo más pragmático?', [
        'Guardar todas las respuestas HTTP manualmente en un único Context raíz',
        'Montar Redux Toolkit con sagas manuales para cada endpoint sin caché',
        'TanStack Query para el server state + Context/Zustand ligero para UI global + separación por features',
        'Poner los `fetch` directamente dentro de los componentes `Button`',
      ], 2, 'TanStack Query absorbe el 80% de la complejidad de datos remotos; mantienes el estado cliente mínimo y el código organizado por features.'),
    ]),
  ],
};

export default world;
