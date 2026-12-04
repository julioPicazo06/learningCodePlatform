import type { World } from '../../../types';
import { A, BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W } from '../../helpers';

const world: World = {
  id: 'kt-arquitecturas',
  emoji: '🏰',
  color: '#ff9a3d',
  level: 'Experto',
  title: 'Torre de Arquitecturas Android',
  desc: 'Capas oficiales, SOLID, MVVM, MVI, Clean Architecture, Room/DataStore, Offline-first y decisión arquitectónica.',
  lessons: [
    L('por-que-arquitectura', '¿Por qué arquitectura? Capas de Android y SOLID', [
      T('<p>Sin arquitectura terminas con una <code>MainActivity</code> gigante que dibuja UI, llama a Retrofit, guarda en SQLite y valida negocio. La guía oficial de arquitectura de Android propone separar en capas (<b>UI</b>, <b>Domain</b> opcional y <b>Data</b>) con flujo de datos unidireccional y principios <b>SOLID</b>.</p>'),
      M('Relaciona cada principio SOLID con su idea clave en Kotlin/Android.', [
        ['**S** · Single Responsibility', 'Cada clase/UseCase tiene una única razón para cambiar'],
        ['**O** · Open/Closed', 'Extiende comportamiento con interfaces/decoradores sin romper lo existente'],
        ['**L** · Liskov Substitution', 'Una implementación `FakeTaskRepo` sustituye fielmente a `RoomTaskRepo`'],
        ['**I** · Interface Segregation', 'Interfaces pequeñas (`TaskReader`, `TaskWriter`) antes que un contrato enorme'],
        ['**D** · Dependency Inversion', 'Las capas altas dependen de interfaces, no de concreciones como Retrofit'],
      ]),
      C(S`
// Capa UI: solo presenta estado y delega acciones
// Capa Domain (opcional): lógica de negocio reutilizable
// Capa Data: repositorios + Room / Retrofit
interface TaskRepository {
    fun observeTasks(): Flow<List<Task>>
}
`, 'ArchitectureLayers.kt'),
      SORT('Ubica cada responsabilidad en la capa oficial de Android correspondiente.', ['UI Layer', 'Domain Layer', 'Data Layer'], [
        ['Mostrar un `CircularProgressIndicator` según `UiState`', 0],
        ['Combinar dos repositorios para validar una regla de negocio reutilizable', 1],
        ['Mapear un `TaskDto` de red a `TaskEntity` de Room', 2],
        ['Capturar clicks del usuario en Compose y enviar eventos al `ViewModel`', 0],
      ]),
      Q(
        'Según la guía oficial de arquitectura de Android, ¿qué capa se considera opcional en pantallas simples?',
        [
          'La capa UI',
          'La capa Data',
          'La capa Domain (útil cuando hay lógica compleja o reutilizada entre varios ViewModels)',
          'El `AndroidManifest.xml`',
        ],
        2,
        'Si un `ViewModel` solo lee datos sencillos, puede depender directamente del `Repository` y añadir `UseCase`s cuando la lógica crezca.',
      ),
    ]),

    L('mvvm-mvp', 'MVVM en Android (y contraste breve con MVP)', [
      T('<p>En el antiguo patrón <b>MVP</b> (Model-View-Presenter), el Presenter mantenía una referencia directa a una interfaz <code>View</code> y debía engancharse/desengancharse manualmente del ciclo de vida para no filtrar memoria.</p><p><b>MVVM</b> en Android resuelve eso con Jetpack <code>ViewModel</code> + <code>StateFlow</code>: el <code>ViewModel</code> no conoce a la <code>View</code>, sobrevive a rotaciones de pantalla y la UI observa su estado. Explora el diagrama:</p>'),
      A('mvvm-android'),
      C(S`
data class ProfileUiState(val name: String = "", val isLoading: Boolean = true)

class ProfileViewModel(private val userRepo: UserRepository) : ViewModel() {
    val uiState: StateFlow<ProfileUiState> = userRepo.observeUser()
        .map { user -> ProfileUiState(name = user.name, isLoading = false) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ProfileUiState())
}
`, 'ProfileViewModel.kt'),
      Q(
        '¿Qué problema clásico de MVP en Android elimina el `ViewModel` de AndroidX?',
        [
          'No guarda referencia a la `View` y sobrevive automáticamente a cambios de configuración como rotar la pantalla',
          'Persiste datos en disco duro aunque el usuario desinstale la app',
          'Evita tener que declarar repositorios',
          'Ejecuta todas las coroutines en el hilo principal sin `Dispatchers`',
        ],
        0,
        'Al desacoplarse de la `Activity`/Compose y sobrevivir a rotaciones, desaparece el boilerplate de `attachView`/`detachView`.',
      ),
      CMP(
        '¿Cuál de estos `ViewModel`s respeta MVVM sin provocar memory leaks?',
        S`
class BadViewModel(private val activity: MainActivity) : ViewModel() {
    fun showToast() = Toast.makeText(activity, "Hola", Toast.LENGTH_SHORT).show()
}
`,
        S`
class GoodViewModel : ViewModel() {
    private val _events = Channel<String>()
    val events = _events.receiveAsFlow()
    fun notifySaved() { _events.trySend("Hola") }
}
`,
        'b',
        'Guardar una `Activity` dentro del `ViewModel` filtra memoria al rotar; emite eventos o estado para que la UI los muestre.',
      ),
    ]),

    L('mvi', 'MVI: Model – View – Intent y flujo unidireccional', [
      T('<p><b>MVI</b> lleva el flujo unidireccional al máximo orden: la <code>View</code> solo envía acciones tipadas (<b>Intents</b>), un <b>Reducer</b> puro calcula el siguiente <b>State</b> inmutable a partir del estado anterior y el resultado, y todo ocurre en un único sentido.</p><p>Es ideal para pantallas complejas con muchos eventos concurrentes y pruebas unitarias deterministas:</p>'),
      A('mvi'),
      C(S`
data class SearchUiState(val query: String = "", val items: List<String> = emptyList())

sealed interface SearchIntent {
    data class QueryChanged(val value: String) : SearchIntent
    data object Clear : SearchIntent
}

fun reduce(state: SearchUiState, intent: SearchIntent): SearchUiState = when (intent) {
    is SearchIntent.QueryChanged -> state.copy(query = intent.value)
    SearchIntent.Clear -> SearchUiState()
}
`, 'SearchMvi.kt'),
      O('Ordena el ciclo completo de MVI desde la interacción del usuario hasta el redibujado.', [
        '1. La View renderiza el UiState actual en Compose',
        '2. El usuario realiza una acción y la View envía un Intent al ViewModel',
        '3. El ViewModel ejecuta efectos/UseCases si requiere datos asíncronos',
        '4. El Reducer puro genera un nuevo UiState inmutable con copy()',
        '5. El StateFlow emite el nuevo UiState y Compose recompone la pantalla',
      ], false),
      Q(
        '¿Qué restricción debe cumplir la función `reduce(state, event)` en MVI?',
        [
          'Debe modificar la lista original in-place sin crear copias',
          'Debe llamar directamente a Room para persistir cambios',
          'Debe usar `GlobalScope.launch` internamente',
          'Debe ser una función pura y determinista sin efectos secundarios',
        ],
        3,
        'Un Reducer puro (`(State, Event) -> State`) facilita depurar qué evento produjo cada estado y se testea sin mocks.',
      ),
    ]),

    L('clean-android', 'Clean Architecture en Android', [
      T('<p><b>Clean Architecture</b> organiza el código alrededor de la <b>regla de dependencia</b>: las capas externas (UI, Room, Retrofit) apuntan hacia <b>Domain</b>, pero Domain (Kotlin puro) nunca importa nada de Android ni librerías externas.</p><p>Domain define entidades, <code>UseCase</code>s y la interfaz del <code>Repository</code>; Data implementa ese contrato mapeando DTOs y Entities:</p>'),
      A('clean-android'),
      C(S`
// :domain (Kotlin puro, cero android.*)
data class Task(val id: String, val title: String, val isDone: Boolean)

interface TaskRepository {
    suspend fun save(task: Task): Result<Unit>
}

class ToggleTaskUseCase(private val repo: TaskRepository) {
    suspend operator fun invoke(task: Task): Result<Unit> =
        repo.save(task.copy(isDone = !task.isDone))
}
`, 'DomainLayer.kt'),
      BUG(
        'Este `UseCase` de la capa Domain viola la regla de la dependencia de Clean Architecture. ¿Qué línea rompe el aislamiento?',
        S`
import android.content.Context

class ToggleTaskUseCase(private val repo: TaskRepository, private val ctx: Context) {
    suspend operator fun invoke(task: Task) = repo.save(task.copy(isDone = !task.isDone))
}
`,
        1,
        'La capa Domain debe permanecer en Kotlin puro sin importar `android.content.Context` ni frameworks externos.',
      ),
      Q(
        '¿Por qué la interfaz `TaskRepository` se define en la capa Domain y su implementación en Data?',
        [
          'Para poder acceder a Room desde Compose sin pasar por el ViewModel',
          'Por inversión de dependencias: el negocio define el contrato que necesita y Data se adapta implementándolo',
          'Porque Kotlin no permite implementar interfaces en el mismo paquete',
          'Para evitar escribir tests unitarios',
        ],
        1,
        'Dependency Inversion desacopla las reglas estables del negocio de detalles volátiles como cambiar Retrofit por Ktor.',
      ),
    ]),

    L('persistencia', 'Persistencia moderna: DataStore y Room', [
      T('<p>Para guardar datos localmente en Android elige la herramienta adecuada: <b>Jetpack DataStore</b> (asíncrono con <code>Flow</code>, seguro frente a bloqueos del hilo UI en lugar de <code>SharedPreferences</code>) para preferencias simples, y <b>Room</b> para datos relacionales con consultas SQL validadas en compilación y emisión reactiva vía <code>Flow</code>.</p>'),
      C(S`
@Entity(tableName = "tasks")
data class TaskEntity(
    @PrimaryKey val id: String,
    val title: String,
    val isDone: Boolean
)

@Dao
interface TaskDao {
    @Query("SELECT * FROM tasks ORDER BY title ASC")
    fun observeAll(): Flow<List<TaskEntity>>

    @Upsert
    suspend fun upsertAll(tasks: List<TaskEntity>)
}
`, 'TaskDao.kt'),
      SORT('Elige el almacenamiento correcto para cada dato.', ['DataStore Preferences', 'Room (SQLite)', 'Android Keystore / Cifrado'], [
        ['Preferencia de tema oscuro o filtro seleccionado', 0],
        ['Catálogo offline de tareas, etiquetas y búsquedas SQL', 1],
        ['Claves criptográficas o tokens de sesión sensibles', 2],
        ['Bandera booleana de si completó el onboarding', 0],
      ]),
      F('Completa el DAO de Room para observar cambios reactivamente y guardar sin bloquear.', S`
@Dao
interface NoteDao {
    @Query("SELECT * FROM notes")
    fun observeNotes(): [[Flow]]<List<NoteEntity>>

    @Upsert
    [[suspend]] fun saveAll(items: List<NoteEntity>)
}
`, ['LiveDataOnly', 'async', 'Blocking']),
      Q(
        '¿Qué ventaja ofrece que `@Query` en un `@Dao` de Room devuelva `Flow<List<TaskEntity>>`?',
        [
          'Borra automáticamente las filas viejas cada 24 horas',
          'Permite usar SQL sin crear `@Entity`',
          'Emite automáticamente una nueva lista cada vez que la tabla `tasks` cambia',
          'Ejecuta la consulta en `Dispatchers.Main` sin necesitar coroutines',
        ],
        2,
        'Room observa invalidaciones de la tabla y emite los nuevos resultados por el `Flow` cada vez que ocurre un insert, update o delete.',
      ),
    ]),

    L('repository-offline', 'Repository pattern y arquitectura Offline-First', [
      T('<p>En una app <b>offline-first</b>, la base de datos local (Room) actúa como <b>Single Source of Truth (SSOT)</b>: la UI lee exclusivamente de Room, mientras la red sincroniza datos nuevos hacia Room en segundo plano.</p>'),
      A('repository-offline'),
      T('<p>Experimenta en el simulador con las estrategias de caché (<i>Offline-first</i>, <i>Network-first</i>, <i>Stale-while-revalidate</i>) y compara latencia frente a frescura de datos:</p>'),
      W('cache'),
      C(S`
class OfflineTaskRepository(
    private val dao: TaskDao,
    private val api: TaskApi
) : TaskRepository {
    override fun observeTasks(): Flow<List<Task>> =
        dao.observeAll().map { entities -> entities.map { it.toDomain() } }

    override suspend fun sync(): Result<Unit> = runCatching {
        val remote = api.fetchTasks()
        dao.upsertAll(remote.map { it.toEntity() })
    }
}
`, 'OfflineTaskRepository.kt'),
      CMP(
        '¿Qué implementación mantiene la pantalla utilizable sin internet siguiendo offline-first?',
        S`
suspend fun loadTasks(): List<Task> = api.fetchTasks().map { it.toDomain() }
`,
        S`
fun observeTasks(): Flow<List<Task>> = dao.observeAll().map { it.map(TaskEntity::toDomain) }
suspend fun sync() { dao.upsertAll(api.fetchTasks().map(TaskDto::toEntity)) }
`,
        'b',
        'Separar lectura reactiva desde Room (`observeTasks`) de sincronización remota (`sync`) garantiza datos inmediatos offline.',
      ),
      Q(
        'En arquitectura offline-first con Room como SSOT, ¿qué ocurre si falla `sync()` por falta de red?',
        [
          'La UI sigue mostrando los datos guardados en Room y puede avisar de forma no intrusiva que no se pudo sincronizar',
          'La base de datos local se borra automáticamente',
          'La app debe mostrar siempre una pantalla en blanco hasta recuperar conexión',
          'Room reintenta infinitamente en el hilo principal',
        ],
        0,
        'Como la lectura siempre viene de Room, el usuario conserva acceso a su información local incluso sin cobertura.',
      ),
    ]),

    L('elegir-arquitectura', '¿Qué arquitectura elijo en Android?', [
      T('<p>No todas las apps requieren la misma complejidad: añadir Clean + multimódulo + MVI a una app de 3 pantallas añade fricción innecesaria, mientras que una app con 10 equipos y lógica offline compleja lo agradece.</p><p>Responde las preguntas del asistente para orientar tu decisión en Android:</p>'),
      W('decider-kotlin'),
      C(S`
// App pequeña/mediana: UI (Compose + ViewModel) -> Repository -> Room/Retrofit
// App grande/compleja:  UI (Compose + MVI/MVVM) -> Domain (UseCases) -> Data (Repos + Sources)
`, 'DecisionGuide.kt'),
      M('Relaciona cada escenario de proyecto con el nivel de arquitectura recomendado.', [
        ['MVP de 4 pantallas, 1 dev', 'Compose + ViewModel (MVVM) + Repository directo'],
        ['Pantalla con múltiples eventos concurrentes y flujos complejos', 'MVI con `Intent` sellados + `Reducer` puro'],
        ['App grande con reglas reutilizables y varios equipos', 'Clean Architecture + modularización por features'],
        ['App que debe funcionar en campo sin cobertura', 'Repository Offline-First con Room como SSOT + WorkManager'],
      ]),
      Q(
        'Estás creando un prototipo rápido de 3 pantallas con 1 desarrollador. ¿Cuál es la mejor decisión?',
        [
          'Crear 12 módulos Gradle, VIPER y UseCases para cada getter trivial',
          'Empezar con Compose + MVVM + Repository bien separado y evolucionar si crece',
          'Meter llamadas de Retrofit dentro de cada `@Composable`',
          'Guardar todo en variables globales dentro de `Application`',
        ],
        1,
        'Aplica la arquitectura mínima que mantenga el código testeable y limpio sin sobreingeniería.',
      ),
    ]),
  ],
};

export default world;
