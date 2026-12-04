import type { ArchDiagram, ArchEdge, ArchNode } from '../../types';

export const N = (
  id: string,
  l: string,
  e: string,
  x: number,
  y: number,
  c: string,
  role: string,
  does: string[],
  never: string[],
  extra: Partial<ArchNode> = {},
): ArchNode => ({ id, l, e, x, y, c, role, does, never, ...extra });

export const E = (from: string, to: string, l: string, desc: string, dash?: boolean): ArchEdge => ({
  from,
  to,
  l,
  desc,
  dash,
});

export const archDiagrams: Record<string, ArchDiagram> = {
  'compose-state-flow': {
    title: 'UDF · Flujo de Estado Unidireccional en Compose',
    intro: 'Escenario: el usuario toca "Agregar tarea" en una pantalla de Jetpack Compose.',
    end: 'El estado fluye hacia abajo y los eventos suben hacia arriba. La UI es una función pura del estado.',
    note: '💡 **Unidirectional Data Flow (UDF)**: la UI nunca muta datos de negocio directamente; siempre envía eventos al ViewModel.',
    nodes: [
      N(
        'ui',
        'Compose UI',
        '🖼️',
        13,
        50,
        '#ff7ab2',
        'Composables sin lógica de negocio que pintan el UiState.',
        [
          'Recolectar `StateFlow` con `collectAsStateWithLifecycle()`',
          'Dibujar la interfaz según el estado actual',
          'Enviar eventos mediante lambdas (`onAddTask`)',
        ],
        [
          'Llamar a Room o Retrofit directamente',
          'Mutar el `UiState` desde la vista',
          'Guardar lógica de negocio en `remember`',
        ],
        {
          sub: 'Screen (@Composable)',
          file: 'TasksScreen.kt',
          code: '@Composable\nfun TasksScreen(state: TasksUiState, onAdd: (String) -> Unit) {\n    // Pinta state y delega eventos al padre/ViewModel\n}',
        },
      ),
      N(
        'vm',
        'ViewModel',
        '🧠',
        46,
        50,
        '#a37bff',
        'Guarda el estado observable y procesa los eventos en `viewModelScope`.',
        [
          'Exponer `StateFlow<TasksUiState>` de solo lectura',
          'Lanzar coroutines en `viewModelScope`',
          'Actualizar el estado de forma atómica con `_uiState.update`',
        ],
        [
          'Guardar referencias a `Context`, `Activity` o Composables',
          'Exponer `MutableStateFlow` directamente a la UI',
        ],
        {
          sub: 'StateFlow<UiState>',
          file: 'TasksViewModel.kt',
          code: 'private val _uiState = MutableStateFlow(TasksUiState())\nval uiState: StateFlow<TasksUiState> = _uiState.asStateFlow()',
        },
      ),
      N(
        'repo',
        'Repository',
        '🔌',
        84,
        24,
        '#3ddc97',
        'Fuente de datos y sincronización (Room / red).',
        [
          'Exponer `Flow<List<Task>>` con los cambios',
          'Ejecutar operaciones `suspend` en `Dispatchers.IO`',
        ],
        [
          'Conocer pantallas o `NavController`',
          'Formatear textos visuales o colores de Material 3',
        ],
        {
          sub: 'Data / Domain',
        },
      ),
      N(
        'effect',
        'UI Effect',
        '🛰️',
        84,
        78,
        '#2ed3e6',
        'Canal para eventos puntuales (Snackbar, navegación) que no deben repetirse al rotar.',
        [
          'Emitir eventos de un solo consumo (`Channel` / `SharedFlow`)',
          'Ser consumido en la UI dentro de `LaunchedEffect`',
        ],
        [
          'Reemplazar al `UiState` permanente de la pantalla',
          'Re-emitirse automáticamente tras cambios de configuración',
        ],
        {
          sub: 'Channel / SharedFlow',
        },
      ),
    ],
    edges: [
      E('ui', 'vm', '1. evento', 'El usuario toca el botón; **Compose UI** invoca `viewModel.onAddTask(title)`.'),
      E('vm', 'repo', '2. suspend', 'El **ViewModel** lanza una coroutine en `viewModelScope` y pide al **Repository** guardar la tarea.'),
      E('repo', 'vm', '3. Flow<Datos>', 'El **Repository** emite la lista actualizada y el **ViewModel** ejecuta `_uiState.update { ... }`.', true),
      E('vm', 'ui', '4. StateFlow', '**Compose UI** detecta el nuevo `TasksUiState` y recompone únicamente los nodos afectados.', true),
      E('vm', 'effect', '5. efecto', 'Si debe mostrar un Snackbar o navegar, el **ViewModel** envía un evento único por `Channel`.'),
      E('effect', 'ui', '6. LaunchedEffect', 'La **UI** consume el efecto dentro de `LaunchedEffect` sin repetirlo al girar la pantalla.', true),
    ],
  },

  'mvvm-android': {
    title: 'MVVM · Model – View – ViewModel en Android',
    intro: 'Escenario: la pantalla de perfil se abre y debe mostrar los datos del usuario.',
    end: 'El ViewModel sobrevive a rotaciones de pantalla y la View solo refleja el último UiState.',
    nodes: [
      N(
        'v',
        'View',
        '🖼️',
        14,
        50,
        '#ff7ab2',
        'Compose Screen, Activity o Fragment que dibuja el estado y reenvía acciones.',
        [
          'Observar `uiState` con `collectAsStateWithLifecycle()`',
          'Notificar eventos del usuario al `ViewModel`',
        ],
        [
          'Contener reglas de negocio o llamadas HTTP',
          'Sobrevivir manualmente a cambios de configuración para datos',
        ],
        {
          sub: 'Compose / Fragment',
        },
      ),
      N(
        'vm',
        'ViewModel',
        '🧠',
        50,
        50,
        '#a37bff',
        'Contenedor de estado ligado al ciclo de vida que coordina presentación y casos de uso.',
        [
          'Sobrevivir a rotaciones y recreación de Activity',
          'Transformar datos del dominio en `UiState` inmutable',
          'Gestionar `viewModelScope`',
        ],
        [
          'Importar vistas de Compose o XML (`TextView`, `Modifier`)',
          'Retener una referencia a `Activity` o `Context` visual',
        ],
        {
          sub: 'AndroidX ViewModel',
          file: 'ProfileViewModel.kt',
          code: 'class ProfileViewModel(private val repo: UserRepository) : ViewModel() {\n    val uiState: StateFlow<ProfileUiState> = repo.observeProfile()\n        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ProfileUiState.Loading)\n}',
        },
      ),
      N(
        'm',
        'Model',
        '📦',
        86,
        50,
        '#3ddc97',
        'Entidades, UseCases y Repositorios que proveen datos reales.',
        [
          'Encapsular entidades y reglas de negocio',
          'Consultar Room, DataStore o APIs remotas',
        ],
        [
          'Conocer la existencia de la View o de Compose',
          'Depender de `viewModelScope`',
        ],
        {
          sub: 'Domain + Data',
        },
      ),
    ],
    edges: [
      E('v', 'vm', '1. observa / evento', 'La **View** se suscribe al `StateFlow` del **ViewModel** y le envía acciones del usuario.'),
      E('vm', 'm', '2. pide datos', 'El **ViewModel** llama funciones `suspend` o recolecta un `Flow` del **Model**.'),
      E('m', 'vm', '3. devuelve datos', 'El **Model** entrega las entidades o lanza/retorna errores tipados.', true),
      E('vm', 'v', '4. emite UiState', 'El **ViewModel** publica el nuevo `UiState` y la **View** se recompone.', true),
    ],
  },

  mvi: {
    title: 'MVI · Model – View – Intent',
    intro: 'Escenario: el usuario escribe una búsqueda y pulsa "Buscar".',
    end: 'Todo cambio pasa por un Intent y un Reducer puro: cero estados inconsistentes.',
    note: '💡 En Android, MVI suele implementarse dentro de un `ViewModel` usando `sealed interface` para **Intent** y `data class` para **UiState**.',
    nodes: [
      N(
        'v',
        'View',
        '🖼️',
        12,
        50,
        '#ff7ab2',
        'Renderiza un único `UiState` y emite `Intent`s tipados.',
        [
          'Pintar la pantalla únicamente desde `state`',
          'Enviar `SearchIntent.QueryChanged` o `SearchIntent.Submit`',
        ],
        [
          'Tener múltiples estados locales contradictorios',
          'Ejecutar lógica de filtrado o red',
        ],
      ),
      N(
        'vm',
        'Store / ViewModel',
        '🗄️',
        43,
        50,
        '#ff9a3d',
        'Única fuente de verdad del estado y coordinador de efectos secundarios.',
        [
          'Recibir `Intent`s en un único punto `onIntent(...)`',
          'Mantener `StateFlow<SearchUiState>`',
          'Despachar side effects asíncronos',
        ],
        [
          'Permitir mutaciones externas al `StateFlow`',
          'Mezclar detalles visuales de Android',
        ],
        {
          file: 'SearchViewModel.kt',
          code: 'fun onIntent(intent: SearchIntent) {\n    when (intent) {\n        is SearchIntent.QueryChanged -> _state.update { reduce(it, intent) }\n        SearchIntent.Submit -> search()\n    }\n}',
        },
      ),
      N(
        'r',
        'Reducer',
        '🧮',
        80,
        22,
        '#a37bff',
        'Función pura: `(State, Event) -> State`. Predecible y 100% testeable.',
        [
          'Calcular el siguiente estado inmutable con `.copy(...)`',
          'Garantizar transiciones deterministas',
        ],
        [
          'Hacer llamadas HTTP o leer la base de datos',
          'Depender de relojes aleatorios o estado mutable global',
        ],
        {
          file: 'SearchReducer.kt',
          code: 'fun reduce(state: SearchUiState, event: SearchEvent): SearchUiState = when (event) {\n    SearchEvent.Loading -> state.copy(isLoading = true, error = null)\n    is SearchEvent.Loaded -> state.copy(isLoading = false, items = event.items)\n}',
        },
      ),
      N(
        'ef',
        'Side Effect / UseCase',
        '🛰️',
        80,
        78,
        '#2ed3e6',
        'Ejecuta operaciones asíncronas fuera del Reducer y produce resultados.',
        [
          'Llamar repositorios o APIs con coroutines',
          'Transformar excepciones en eventos de resultado',
        ],
        [
          'Mutar el `UiState` directamente',
          'Conocer a la `View`',
        ],
      ),
    ],
    edges: [
      E('v', 'vm', '1. Intent', 'La **View** envía `SearchIntent.Submit` al **Store / ViewModel**.'),
      E('vm', 'ef', '2. lanza trabajo', 'El **ViewModel** dispara el **UseCase** asíncrono para consultar resultados.'),
      E('ef', 'r', '3. Result/Event', 'Al terminar, el resultado entra como un evento interno al **Reducer**.', true),
      E('r', 'vm', '4. nuevo State', 'El **Reducer** produce un nuevo `SearchUiState` inmutable sin mutar el anterior.'),
      E('vm', 'v', '5. render', 'La **View** recolecta el nuevo estado y actualiza la interfaz.', true),
    ],
  },

  'clean-android': {
    title: 'Clean Architecture · La Regla de la Dependencia',
    intro: 'Escenario: la pantalla solicita el detalle de una tarea sin acoplarse a Room ni Retrofit.',
    end: 'Domain permanece en Kotlin puro; UI y Data dependen de él, nunca al revés.',
    nodes: [
      N(
        'ui',
        'Presentation',
        '🖼️',
        12,
        50,
        '#ff7ab2',
        'Capa visual: Composables, Navigation y ViewModels.',
        [
          'Invocar `UseCase`s desde el `ViewModel`',
          'Mapear modelos de dominio a `UiState`',
        ],
        [
          'Importar `@Entity` de Room o DTOs de Retrofit',
          'Contener reglas de negocio críticas',
        ],
        { sub: 'Compose + ViewModel' },
      ),
      N(
        'uc',
        'UseCase',
        '⚙️',
        37,
        50,
        '#a37bff',
        'Encapsula una acción concreta del negocio en Kotlin puro.',
        [
          'Validar reglas de negocio reutilizables',
          'Depender únicamente de interfaces de `Repository`',
        ],
        [
          'Importar `android.*`, Compose, Retrofit o Room',
          'Conocer cómo se guardan los datos',
        ],
        {
          sub: 'Domain · Kotlin puro',
          file: 'ToggleTaskUseCase.kt',
          code: 'class ToggleTaskUseCase(private val repo: TaskRepository) {\n    suspend operator fun invoke(task: Task): Result<Unit> =\n        repo.save(task.copy(isDone = !task.isDone))\n}',
        },
      ),
      N(
        'rp',
        'Repository (contrato)',
        '📜',
        63,
        50,
        '#3ddc97',
        'Interfaz definida en Domain que declara qué necesita el negocio.',
        [
          'Declarar contratos con entidades de dominio',
          'Invertir la dependencia respecto a Data',
        ],
        [
          'Contener implementación SQL o HTTP',
          'Exponer `TaskDto` o `TaskEntity`',
        ],
        { sub: 'Domain · interface' },
      ),
      N(
        'ri',
        'RepositoryImpl',
        '🔌',
        88,
        24,
        '#ff9a3d',
        'Implementa la interfaz de Domain orquestando fuentes locales y remotas.',
        [
          'Mapear `DTO` / `Entity` ↔ `Domain Model`',
          'Coordinar caché y red',
        ],
        [
          'Tomar decisiones de navegación o UI',
          'Filtrar excepciones HTTP crudas hacia Domain sin mapear',
        ],
        { sub: 'Data' },
      ),
      N(
        'ds',
        'DataSources',
        '🌐',
        88,
        78,
        '#2ed3e6',
        'Implementaciones externas: Retrofit, Ktor, Room, DataStore.',
        [
          'Ejecutar peticiones HTTP y queries SQL',
          'Serializar JSON y tablas locales',
        ],
        [
          'Contener lógica de negocio',
          'Conocer al `ViewModel`',
        ],
        { sub: 'Data · Retrofit / Room' },
      ),
    ],
    edges: [
      E('ui', 'uc', '1. invoke()', 'El **ViewModel** (Presentation) ejecuta el **UseCase**.'),
      E('uc', 'rp', '2. usa contrato', 'El **UseCase** pide o guarda datos a través de la **interfaz** definida en Domain.'),
      E('ri', 'rp', '3. implementa', '**RepositoryImpl** (Data) implementa la interfaz: la flecha apunta hacia Domain.', true),
      E('ri', 'ds', '4. consulta', '**RepositoryImpl** llama a **DataSources** (Retrofit/Room) y mapea a modelos de dominio.'),
    ],
  },

  'repository-offline': {
    title: 'Repository Offline-First · Room como SSOT',
    intro: 'Escenario: el usuario abre TareasPro en el metro sin internet y más tarde recupera conexión.',
    end: 'La UI siempre lee de Room; la red solo sincroniza la base de datos local.',
    note: '💡 **SSOT (Single Source of Truth)**: una única fuente oficial de lectura evita mostrar datos desincronizados entre caché y pantalla.',
    nodes: [
      N(
        'ui',
        'ViewModel / UI',
        '🖼️',
        13,
        50,
        '#ff7ab2',
        'Observa el `Flow` del repositorio y dispara sincronizaciones.',
        [
          'Recolectar `observeTasks()` de forma continua',
          'Mostrar estado de caché inmediatamente y banner si falla `sync()`',
        ],
        [
          'Fusionar manualmente listas de red y de Room en la UI',
          'Consultar `TaskDao` o `TaskApi` directamente',
        ],
      ),
      N(
        'repo',
        'OfflineRepository',
        '🔄',
        46,
        50,
        '#a37bff',
        'Coordina Room (lectura/escritura) y API remota (sincronización).',
        [
          'Exponer `Flow<List<Task>>` respaldado por Room',
          'Descargar DTOs remotos y guardarlos en Room',
        ],
        [
          'Devolver listas en memoria desalineadas de Room',
          'Bloquear la UI esperando red si ya hay datos locales',
        ],
        {
          file: 'OfflineTaskRepository.kt',
          code: 'override fun observeTasks(): Flow<List<Task>> =\n    dao.observeAll().map { list -> list.map { it.toDomain() } }\n\noverride suspend fun sync() {\n    val remote = api.fetchTasks()\n    dao.upsertAll(remote.map { it.toEntity() })\n}',
        },
      ),
      N(
        'local',
        'Room DAO (SSOT)',
        '💾',
        84,
        24,
        '#3ddc97',
        'Base de datos local SQLite: la única fuente de verdad para la UI.',
        [
          'Emitir automáticamente por `Flow` ante cada cambio en tabla',
          'Persistir tareas offline y cambios locales',
        ],
        [
          'Hacer llamadas de red',
          'Conocer detalles de Retrofit o JSON',
        ],
      ),
      N(
        'remote',
        'API Remota',
        '🌐',
        84,
        78,
        '#2ed3e6',
        'Servidor REST/GraphQL consumido vía Retrofit o Ktor.',
        [
          'Entregar datos actualizados cuando hay conectividad',
          'Recibir mutaciones pendientes al sincronizar',
        ],
        [
          'Actualizar directamente el estado de Compose',
          'Suplantar a Room como lectura primaria offline',
        ],
      ),
    ],
    edges: [
      E('ui', 'repo', '1. observeTasks()', 'El **ViewModel** se suscribe al `Flow` del **OfflineRepository**.'),
      E('local', 'repo', '2. Flow local', '**Room** emite de inmediato las tareas guardadas en el dispositivo.', true),
      E('repo', 'ui', '3. render instantáneo', 'La **UI** pinta al instante los datos locales, aunque no haya conexión.', true),
      E('repo', 'remote', '4. sync()', 'En segundo plano, el **Repository** pide las novedades a la **API Remota**.'),
      E('remote', 'repo', '5. DTOs', 'La **API** devuelve la respuesta remota actualizada.', true),
      E('repo', 'local', '6. upsertAll()', 'El **Repository** escribe en **Room**, lo que dispara una nueva emisión automática hacia la UI.'),
    ],
  },

  'hilt-di': {
    title: 'Hilt · Inyección de Dependencias en Android',
    intro: 'Escenario: se abre `TasksActivity` y Compose solicita `hiltViewModel()`.',
    end: 'Hilt construye el grafo en tiempo de compilación sin boilerplate manual ni Service Locators.',
    nodes: [
      N(
        'comp',
        'SingletonComponent',
        '🏛️',
        14,
        24,
        '#ff9a3d',
        'Contenedor de nivel Application que vive mientras la app está activa.',
        [
          'Mantener instancias compartidas (`@Singleton`) como OkHttp o Room',
          'Proveer dependencias a componentes hijos (`ViewModelComponent`)',
        ],
        [
          'Guardar referencias a `Activity` o vistas',
          'Crear un ViewModel por cada llamada si su scope es de pantalla',
        ],
        { sub: '@HiltAndroidApp' },
      ),
      N(
        'mod',
        '@Module',
        '🧩',
        14,
        78,
        '#2ed3e6',
        'Enseña a Hilt cómo construir interfaces (`@Binds`) y librerías externas (`@Provides`).',
        [
          'Vincular `TaskRepository` → `OfflineTaskRepository` con `@Binds`',
          'Instanciar Retrofit, OkHttp y `AppDatabase` con `@Provides`',
        ],
        [
          'Contener lógica de negocio de la app',
          'Depender de UI o Views',
        ],
        {
          file: 'DataModule.kt',
          code: '@Module\n@InstallIn(SingletonComponent::class)\nabstract class RepoModule {\n    @Binds abstract fun bindRepo(impl: OfflineTaskRepository): TaskRepository\n}',
        },
      ),
      N(
        'vm',
        '@HiltViewModel',
        '🧠',
        50,
        50,
        '#a37bff',
        'ViewModel cuyas dependencias se inyectan por constructor automáticamente.',
        [
          'Declarar `@Inject constructor(private val repo: TaskRepository)`',
          'Recibir dependencias ya resueltas y testearse sin Hilt en unit tests',
        ],
        [
          'Instanciar `Retrofit` o `Room` con `new` dentro de sí mismo',
          'Depender de `@AndroidEntryPoint`',
        ],
      ),
      N(
        'ui',
        'Screen / Activity',
        '🖼️',
        86,
        50,
        '#ff7ab2',
        'Punto de entrada Android anotado con `@AndroidEntryPoint` y Compose.',
        [
          'Solicitar el ViewModel con `hiltViewModel()`',
          'Delegar el grafo de creación completamente a Hilt',
        ],
        [
          'Construir manualmente repositorios ni bases de datos',
          'Llamar a módulos de Hilt directamente',
        ],
      ),
    ],
    edges: [
      E('mod', 'comp', '1. @InstallIn', 'El **@Module** registra sus `@Binds` y `@Provides` dentro de **SingletonComponent**.'),
      E('comp', 'vm', '2. @Inject', 'Hilt resuelve `TaskRepository` desde el grafo y lo inyecta en **@HiltViewModel**.'),
      E('vm', 'ui', '3. hiltViewModel()', 'La **Screen** recibe el `TasksViewModel` listo dentro de la `@AndroidEntryPoint` Activity.', true),
    ],
  },
};
