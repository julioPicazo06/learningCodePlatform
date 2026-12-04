import type { World } from '../../../types';
import { BUG, C, CHK, CMP, L, Q, S, SORT, T, TIP } from '../../helpers';

const world: World = {
  id: 'rt-proyecto',
  emoji: '🚀',
  color: '#d946ef',
  level: 'Maestría',
  title: 'Proyecto Final: TareasPro',
  desc: 'Construye TareasPro web de principio a fin: Vite + React + TS estricto, pnpm, FSD/Clean ligero, TanStack Query, Zod, tests y GitHub Pages.',
  lessons: [

    L('p-arquitectura', 'Misión 1 · Cimientos, Vite y estructura Feature-Sliced', [
      T('<p>¡Hora de construir <b>TareasPro</b> web! Aplicaremos todo lo aprendido en un proyecto real con <b>Vite + React 19 + TypeScript estricto + pnpm</b>, organizado con <b>Feature-Sliced Design / Clean ligero</b>, validación con <b>Zod</b>, <b>TanStack Query</b>, <b>Vitest + RTL + Playwright</b> y despliegue en <b>GitHub Pages</b>.</p><p>Los equipos senior diseñan los límites y reglas del compilador antes de escribir la primera pantalla.</p>'),
      C(`tareas-pro/
├── .github/workflows/ci.yml
├── src/
│   ├── app/              # Providers (QueryClientProvider), router, estilos base
│   ├── pages/            # TasksPage (compone features sin lógica HTTP)
│   ├── features/         # create-task/, toggle-task/, filter-tasks/
│   ├── entities/task/    # taskSchema (Zod), tipo Task, TaskRow UI
│   └── shared/           # apiClient, Button accesible, utilidades
├── tsconfig.json         # strict: true + noUncheckedIndexedAccess: true
└── vite.config.ts        # alias '@' + base para GitHub Pages`, 'Estructura de TareasPro', 'plain'),
      SORT('Clasifica cada requisito de TareasPro en funcional o no funcional:', ['Requisito Funcional ✅', 'Requisito No Funcional ⚙️'], [
        ['El usuario puede crear, filtrar y completar tareas', 0],
        ['Todas las respuestas de API se validan en runtime con Zod', 1],
        ['La app cumple accesibilidad por teclado y `aria-label` en botones de icono', 1],
        ['El usuario ve un mensaje de error claro si falla la red al guardar', 0],
        ['Cada PR pasa `tsc --noEmit`, ESLint y Vitest automáticamente en CI', 1],
      ]),
      Q('¿Por qué configuramos `"strict": true`, alias `@/` y las capas FSD antes de programar pantallas?', [
        'Porque Vite no arranca sin una carpeta `entities`',
        'Porque fija contratos claros desde el día uno y evita refactorizar cientos de imports y `any` acumulados más adelante',
        'Porque TanStack Query exige exactamente cinco carpetas en `src/`',
        'Para saltarse la escritura de tests unitarios',
      ], 1, 'Definir límites de dependencias y reglas estrictas al inicio mantiene la base de código limpia conforme crecen las features.'),
      CHK('Misión 1: inicializa TareasPro en tu entorno local.', [
        'Crea el proyecto con `pnpm create vite tareas-pro --template react-ts` e instala dependencias (`pnpm install`)',
        'Activa `"strict": true` y `"noUncheckedIndexedAccess": true` en `tsconfig.json` y configura el alias `@/` en `vite.config.ts`',
        'Crea la estructura `src/{app,pages,features,entities/task,shared/{ui,api}}`',
        'Añade scripts `typecheck`, `lint` y `test` en `package.json` y haz tu primer commit',
      ]),
    ]),

    L('p-dominio-api', 'Misión 2 · Contratos con Zod, API y TanStack Query', [
      T('<p>Empezamos por los datos y contratos en <code>entities/task</code> y <code>shared/api</code>: un esquema <b>Zod</b> único define la forma de <code>Task</code> tanto en compilación como en runtime, y los hooks de <b>TanStack Query</b> gestionan caché, estados de carga e invalidación tras cada mutación.</p>'),
      C(S`
// src/entities/task/model/taskSchema.ts
import { z } from 'zod';

export const taskSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  done: z.boolean(),
});
export type Task = z.infer<typeof taskSchema>;

// src/entities/task/api/useTasksQuery.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
  const res = await fetch('/api/tasks', { signal });
  if (!res.ok) throw new Error(‵HTTP ¤{res.status}‵);
  return z.array(taskSchema).parse(await res.json());
}

export function useTasksQuery() {
  return useQuery({ queryKey: ['tasks'], queryFn: ({ signal }) => fetchTasks(signal) });
}

export function useToggleTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (task: Task) => ({ ...task, done: !task.done }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}
`, 'taskModel.ts', 'ts'),
      BUG('Esta función confía ciegamente en el JSON del servidor y oculta cambios rotos hasta que estallan en la UI. ¿Qué línea tiene el fallo?', S`
export async function fetchTasks(): Promise<Task[]> {
  const res = await fetch('/api/tasks');
  if (!res.ok) throw new Error('Error al cargar tareas');
  return (await res.json()) as Task[];
}
`, 4, '`as Task[]` desaparece al compilar a JavaScript; si la API cambia un campo, el error pasará silencioso. Usa `z.array(taskSchema).parse(await res.json())`.'),
      Q('Tras completar una tarea en `useToggleTaskMutation`, ¿qué mecanismo actualiza la lista en pantalla automáticamente?', [
        'Hacer `window.location.reload()` en `onSuccess`',
        'Mutando el array global directamente sin avisar a React',
        'Invalidar `queryKey: ["tasks"]` con `queryClient.invalidateQueries` (o aplicar actualización optimista en caché)',
        'Llamar a `useEffect` dentro de la mutación',
      ], 2, 'Invalidar la `queryKey` marca los datos como obsoletos y TanStack Query revalida automáticamente todos los componentes suscritos.'),
      CHK('Misión 2: implementa contratos, repositorio y caché remota.', [
        'Instala `zod` y `@tanstack/react-query` con `pnpm add`',
        'Define `taskSchema`, `type Task` e implementa `fetchTasks` / `createTask` / `toggleTask` (o adaptador sobre `localStorage` simulando latencia)',
        'Envuelve `<App />` con `<QueryClientProvider>` en `src/app/`',
        'Crea `useTasksQuery` y las mutaciones con invalidación de `["tasks"]`',
      ]),
    ]),

    L('p-ui-features', 'Misión 3 · UI accesible, formularios y slices de features', [
      T('<p>Ahora construimos la interfaz de <b>TareasPro</b>: componemos <code>TasksPage</code> uniendo los slices <code>create-task</code> (formulario con <b>React Hook Form + Zod</b>), <code>filter-tasks</code> y <code>toggle-task</code>. Cada botón sin texto llevará su <code>aria-label</code>, los errores usarán <code>role="alert"</code> y un <code>ErrorBoundary</code> protegerá el árbol.</p>'),
      C(S`
// src/features/create-task/ui/CreateTaskForm.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const createTaskSchema = z.object({ title: z.string().trim().min(2, 'Escribe al menos 2 caracteres') });
type CreateTaskInput = z.infer<typeof createTaskSchema>;

export function CreateTaskForm({ onCreate }: { onCreate: (title: string) => Promise<void> }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
  });

  const submit = handleSubmit(async ({ title }) => {
    await onCreate(title);
    reset();
  });

  return (
    <form onSubmit={submit} aria-label="Crear tarea">
      <label htmlFor="task-title">Nueva tarea</label>
      <input id="task-title" aria-invalid={Boolean(errors.title)} {...register('title')} />
      {errors.title && <p role="alert">{errors.title.message}</p>}
      <button type="submit" disabled={isSubmitting}>Agregar</button>
    </form>
  );
}
`, 'CreateTaskForm.tsx'),
      CMP('¿Qué implementación de `TasksPage` mantiene las capas desacopladas y legibles?', S`
export function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  useEffect(() => { fetch('/api/tasks').then((r) => r.json()).then(setTasks); }, []);
  return <div>{/* 350 líneas con form, filtros, fetch y estilos mezclados */}</div>;
}
`, S`
export function TasksPage() {
  const { data: tasks = [], isPending, isError } = useTasksQuery();
  const { mutateAsync: createTask } = useCreateTaskMutation();
  if (isPending) return <p>Cargando tareas...</p>;
  if (isError) return <p role="alert">No pudimos cargar tus tareas.</p>;
  return (
    <PageLayout header={<h1>TareasPro</h1>}>
      <CreateTaskForm onCreate={createTask} />
      <TaskList tasks={tasks} />
    </PageLayout>
  );
}
`, 'b', 'En la versión B `TasksPage` solo coordina estado de alto nivel y compone slices independientes (`CreateTaskForm`, `TaskList`).'),
      Q('En `CreateTaskForm`, ¿qué atributo ARIA hace que un lector de pantalla anuncie inmediatamente el mensaje de validación cuando aparece?', [
        '`role="alert"` en el mensaje de error (junto con `aria-invalid` en el input)',
        '`aria-hidden="true"` en el párrafo de error',
        '`tabIndex={-1}` en el formulario completo',
        '`role="presentation"` en el botón enviar',
      ], 0, '`role="alert"` actúa como región viva asertiva para anunciar errores de validación sin mover el foco del usuario.'),
      CHK('Misión 3: construye las pantallas y slices de TareasPro.', [
        'Crea `shared/ui/Button.tsx` extendiendo `ComponentProps<"button">` y un `<ErrorBoundary>` reutilizable',
        'Implementa `CreateTaskForm` con `react-hook-form`, `@hookform/resolvers/zod` y validación compartida',
        'Implementa `TaskRow` con checkbox nativo accesible (`<label>` asociado) y botón de borrado con `aria-label`',
        'Ensambla `TasksPage` con filtro por estado (`all` / `pending` / `done`) y estados de carga y error claros',
      ]),
    ]),

    L('p-calidad-deploy', 'Misión 4 · Tests, E2E y despliegue en GitHub Pages', [
      T('<p>Un proyecto profesional se entrega <b>probado, accesible y automatizado</b>. Cerramos <b>TareasPro</b> escribiendo pruebas de integración con <b>Vitest + React Testing Library + MSW</b>, un recorrido crítico en <b>Playwright</b> y el workflow de <b>GitHub Actions</b> que valida todo y publica en <b>GitHub Pages</b>.</p>'),
      C(S`
// src/pages/TasksPage.test.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TasksPage } from './TasksPage';

it('permite crear una tarea y verla en la lista', async () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><TasksPage /></QueryClientProvider>);

  await userEvent.type(await screen.findByLabelText('Nueva tarea'), 'Publicar v1');
  await userEvent.click(screen.getByRole('button', { name: 'Agregar' }));

  expect(await screen.findByText('Publicar v1')).toBeInTheDocument();
});
`, 'TasksPage.test.tsx'),
      BUG('Este test pasa a veces y falla otras veces después de pulsar Crear porque el fetch tarda unos milisegundos. ¿Qué línea es síncrona por error?', S`
it('muestra la nueva tarea tras crearla', async () => {
  renderWithProviders(<TasksPage />);
  await userEvent.type(screen.getByLabelText('Nueva tarea'), 'Configurar CI');
  await userEvent.click(screen.getByRole('button', { name: 'Agregar' }));
  expect(screen.getByText('Configurar CI')).toBeInTheDocument();
});
`, 5, '`getByText` falla inmediatamente si el texto aún no está en el DOM tras la petición asíncrona; usa `await screen.findByText("Configurar CI")`.'),
      Q('Al desplegar una SPA Vite en GitHub Pages bajo `https://tu-usuario.github.io/tareas-pro/`, la página carga en blanco con errores 404 en los `.js`. ¿Qué suele faltar?', [
        'Instalar React 19 como `devDependency`',
        'Configurar `base: "/tareas-pro/"` en `vite.config.ts` para que las rutas de assets incluyan el subdirectorio del repositorio',
        'Cambiar todos los archivos `.tsx` a `.jsx`',
        'Desactivar `"strict": true` antes de hacer `vite build`',
      ], 1, 'Por defecto `base` vale `"/"`, por lo que busca `/assets/index.js` en la raíz del dominio en lugar de `/tareas-pro/assets/index.js`.'),
      CHK('Misión 4: blinda la calidad y publica TareasPro.', [
        'Configura Vitest + Testing Library + MSW y escribe al menos 3 tests de flujo real (cargar, crear, error de red)',
        'Añade al menos 1 test E2E en Playwright verificando creación y completado de tarea sin `waitForTimeout`',
        'Configura `base` en `vite.config.ts` y crea `.github/workflows/ci.yml` con `typecheck`, `lint`, `test`, `build` y deploy a GitHub Pages',
        'Sube a GitHub, comprueba que el pipeline está en verde ✅ y verifica la web publicada en vivo',
      ]),
      TIP('🎓 ¡Misión cumplida! Ya dominas el ciclo completo de React + TypeScript moderno: desde `strict` y narrowing hasta arquitectura escalable, testing real y CI/CD en producción.'),
    ]),
  ],
};

export default world;
