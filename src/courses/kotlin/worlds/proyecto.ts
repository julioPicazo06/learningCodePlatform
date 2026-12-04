import type { World } from '../../../types';
import { BUG, C, CHK, CMP, L, O, Q, S, SORT, T, TIP } from '../../helpers';

const world: World = {
  id: 'kt-proyecto',
  emoji: '🚀',
  color: '#d946ef',
  level: 'Maestría',
  title: 'Proyecto Final: TareasPro',
  desc: 'Construye TareasPro en Android de principio a fin: Clean + MVVM/MVI, Room offline-first, Hilt, Compose, tests y release.',
  lessons: [
    L('kt-p-plan', 'Misión 1 · Arquitectura, Gradle y setup de TareasPro', [
      T('<p>Vas a construir <b>TareasPro</b>, una app Android moderna de gestión de tareas con:</p><ul><li>Lista, creación, completado y borrado con <b>Jetpack Compose (Material 3)</b>.</li><li>Arquitectura <b>Clean + MVVM/MVI</b> con estado unidireccional.</li><li>Persistencia <b>offline-first con Room</b>, inyección con <b>Hilt</b>, <b>tests con JUnit + Turbine</b> y configuración lista para release.</li></ul>'),
      C(S`
TareasPro/
├── gradle/libs.versions.toml
├── app/                         // @HiltAndroidApp, NavHost, MainActivity
├── core/
│   ├── model/                   // Task (Kotlin puro)
│   └── database/                // AppDatabase, TaskEntity, TaskDao
└── feature/tasks/
    ├── domain/                  // TaskRepository, ToggleTaskUseCase
    ├── data/                    // OfflineTaskRepository, DataModule
    └── ui/                      // TasksUiState, TasksViewModel, TasksScreen
`, 'Estructura TareasPro', 'plain'),
      SORT('Clasifica los requisitos de TareasPro antes de escribir código.', ['Funcional', 'No funcional'], [
        ['El usuario puede crear, completar y eliminar tareas', 0],
        ['La lista carga instantáneamente sin conexión usando Room', 1],
        ['El usuario puede filtrar tareas pendientes o completadas', 0],
        ['Los tests del ViewModel corren en menos de 1 segundo sin emulador', 1],
        ['El build release aplica R8 y Baseline Profile', 1],
      ]),
      Q(
        '¿Por qué empezar configurando `libs.versions.toml` y el contrato del módulo/paquete `domain` antes que las pantallas?',
        [
          'Fija versiones consistentes para Hilt/Room/Compose y el dominio guía el contrato sin acoplarse a detalles de UI o base de datos',
          'Porque Android Studio impide crear `@Composable` si Room no existe primero',
          'Para evitar usar `StateFlow` en el ViewModel',
          'Porque KSP solo analiza archivos de UI al final',
        ],
        0,
        'Definir versiones y contratos estables desde el inicio evita refactorizaciones en cascada cuando conectes UI y datos.',
      ),
      CHK('Misión 1: prepara el proyecto base en Android Studio.', [
        'Crea un proyecto Empty Activity (Compose Material 3, minSdk 26+) llamado **TareasPro**',
        'Configura `gradle/libs.versions.toml` con **KSP**, **Hilt**, **Room**, **Navigation Compose**, **Lifecycle Runtime Compose** y **Turbine**',
        'Crea la estructura de paquetes o módulos `core/model`, `core/database` y `feature/tasks/{domain,data,ui}`',
        'Inicializa el repositorio Git con `.gitignore` estándar de Android y realiza tu primer commit',
      ]),
    ]),

    L('kt-p-dominio', 'Misión 2 · Dominio, Room y Repository offline-first', [
      T('<p>Implementa el corazón estable del dominio en Kotlin puro (<code>Task</code>, <code>TaskRepository</code>, <code>ToggleTaskUseCase</code>) y luego construye la capa de datos con <b>Room</b> como Single Source of Truth y <b>Hilt</b> para enlazar la interfaz.</p>'),
      C(S`
// domain
data class Task(val id: String, val title: String, val isDone: Boolean)

interface TaskRepository {
    fun observeTasks(): Flow<List<Task>>
    suspend fun addTask(title: String)
    suspend fun toggleTask(task: Task)
    suspend fun deleteTask(id: String)
}

class ToggleTaskUseCase @Inject constructor(private val repo: TaskRepository) {
    suspend operator fun invoke(task: Task) = repo.toggleTask(task)
}
`, 'TaskDomain.kt'),
      BUG(
        'Este `UseCase` dentro del paquete `domain` rompe Clean Architecture. ¿Qué línea introduce la violación?',
        S`
package com.tareaspro.feature.tasks.domain

import androidx.room.Entity

class ToggleTaskUseCase(private val repo: TaskRepository) {
    suspend operator fun invoke(task: Task) = repo.toggleTask(task)
}
`,
        3,
        'El paquete `domain` debe ser independiente de Room y Android; usa únicamente entidades de dominio e interfaces.',
      ),
      CMP(
        '¿Qué implementación de `TaskRepository` garantiza experiencia offline-first real?',
        S`
override fun observeTasks(): Flow<List<Task>> = flow {
    emit(api.fetchTasks().map { it.toDomain() })
}
`,
        S`
override fun observeTasks(): Flow<List<Task>> =
    dao.observeAll().map { entities -> entities.map { it.toDomain() } }
`,
        'b',
        'Leer continuamente desde el `Flow` de Room asegura datos inmediatos sin red y actualizaciones automáticas cuando cambia la BD.',
      ),
      CHK('Misión 2: construye Domain y Data con Room + Hilt.', [
        'Crea `Task`, `TaskRepository` y al menos 2 UseCases (`AddTaskUseCase`, `ToggleTaskUseCase`)',
        'Implementa `TaskEntity`, `TaskDao` (con `Flow<List<TaskEntity>>` y `@Upsert`) y `AppDatabase` en Room',
        'Implementa `OfflineTaskRepository` mapeando `TaskEntity` ↔ `Task`',
        'Crea un `@Module` de Hilt con `@Binds` para `TaskRepository` y `@Provides` para `AppDatabase` y `TaskDao`',
      ]),
    ]),

    L('kt-p-ui', 'Misión 3 · Compose, ViewModel + MVI/MVVM e Hilt', [
      T('<p>Ahora conecta la capa visual siguiendo flujo de estado unidireccional: modela <code>TasksUiState</code> y <code>TasksIntent</code>, construye un <code>@HiltViewModel</code> que exponga <code>StateFlow</code> y crea una pantalla <code>TasksScreen</code> completamente <i>stateless</i> en Material 3.</p>'),
      C(S`
data class TasksUiState(val tasks: List<Task> = emptyList(), val isLoading: Boolean = true)

sealed interface TasksIntent {
    data class Add(val title: String) : TasksIntent
    data class Toggle(val task: Task) : TasksIntent
    data class Delete(val id: String) : TasksIntent
}

@HiltViewModel
class TasksViewModel @Inject constructor(
    private val repo: TaskRepository,
    private val toggleTask: ToggleTaskUseCase
) : ViewModel() {
    val uiState: StateFlow<TasksUiState> = repo.observeTasks()
        .map { TasksUiState(tasks = it, isLoading = false) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), TasksUiState())

    fun onIntent(intent: TasksIntent) {
        viewModelScope.launch {
            when (intent) {
                is TasksIntent.Add -> repo.addTask(intent.title)
                is TasksIntent.Toggle -> toggleTask(intent.task)
                is TasksIntent.Delete -> repo.deleteTask(intent.id)
            }
        }
    }
}
`, 'TasksViewModel.kt'),
      CMP(
        'El usuario toca una tarea para completarla. ¿Qué `TasksScreen` respeta el flujo unidireccional?',
        S`
Checkbox(
    checked = task.isDone,
    onCheckedChange = { onIntent(TasksIntent.Toggle(task)) }
)
`,
        S`
Checkbox(
    checked = task.isDone,
    onCheckedChange = { scope.launch { taskDao.upsert(task.copy(isDone = it).toEntity()) } }
)
`,
        'a',
        'La UI solo emite un `TasksIntent` hacia el `ViewModel`; jamás toca el DAO directamente.',
      ),
      Q(
        '¿Qué dos anotaciones de Hilt son imprescindibles para poder llamar a `hiltViewModel()` dentro de Compose en `MainActivity`?',
        [
          '`@Singleton` en `MainActivity` y `@Provides` en `TasksScreen`',
          '`@Module` en `Application` y `@Binds` en `MainActivity`',
          '`@HiltAndroidApp` en tu clase `Application` y `@AndroidEntryPoint` en `MainActivity`',
          '`@Composable` en el `ViewModel` y `@Inject` en el `NavHost`',
        ],
        2,
        'Hilt genera el componente raíz en `@HiltAndroidApp` y habilita la provisión de ViewModels dentro de `@AndroidEntryPoint`.',
      ),
      CHK('Misión 3: construye la interfaz en Jetpack Compose.', [
        'Anota tu `Application` con `@HiltAndroidApp` y `MainActivity` con `@AndroidEntryPoint`',
        'Implementa `TasksUiState`, `TasksIntent` y `TasksViewModel` con `SharingStarted.WhileSubscribed(5_000)`',
        'Crea `TasksRoute` recolectando con `collectAsStateWithLifecycle()` y `TasksScreen` stateless con `LazyColumn` y `key = { it.id }`',
        'Añade diálogo/campo para crear tareas, borrado y navegación tipada (`@Serializable`) hacia una pantalla de detalle',
      ]),
    ]),

    L('kt-p-release', 'Misión 4 · Tests, R8 y release en Play Store', [
      T('<p>Cierra el proyecto como un equipo profesional: valida lógica y flujos con <b>JUnit + Turbine + FakeRepository</b>, añade pruebas de UI con <b>ComposeTestRule</b>, habilita <b>R8 + Baseline Profile</b> y automatiza el pipeline en CI.</p>'),
      C(S`
class TasksViewModelTest {
    @get:Rule val mainRule = MainDispatcherRule()

    @Test
    fun ‵al agregar tarea el StateFlow emite la nueva lista‵() = runTest {
        val fakeRepo = FakeTaskRepository()
        val vm = TasksViewModel(fakeRepo, ToggleTaskUseCase(fakeRepo))

        vm.uiState.test {
            assertEquals(true, awaitItem().isLoading)
            vm.onIntent(TasksIntent.Add("Publicar TareasPro"))
            val loaded = awaitItem()
            assertEquals(1, loaded.tasks.size)
            assertEquals("Publicar TareasPro", loaded.tasks.first().title)
            cancelAndIgnoreRemainingEvents()
        }
    }
}
`, 'TasksViewModelTest.kt'),
      O('Ordena los pasos finales antes de distribuir TareasPro a testers.', [
        '1. Correr tests unitarios (UseCases + ViewModel con Turbine)',
        '2. Ejecutar Compose UI tests en dispositivo/emulador',
        '3. Pasar Android Lint y probar el build release con R8 (isMinifyEnabled = true)',
        '4. Generar Baseline Profile para optimizar el arranque en frío',
        '5. Subir el .aab firmado a Internal Testing en Google Play Console',
      ], false),
      Q(
        '¿Qué ventaja principal aporta usar `FakeTaskRepository` + `Turbine` en `TasksViewModelTest`?',
        [
          'Compila el `.aab` automáticamente al terminar los tests',
          'Verifica paso a paso las transiciones de `StateFlow` de forma determinista en milisegundos sin emulador ni SQLite real',
          'Reemplaza la necesidad de probar el build release con R8',
          'Permite saltarse la regla `MainDispatcherRule` sin error',
        ],
        1,
        'Combinar un fake en memoria con Turbine permite probar todo el flujo reactivo del `ViewModel` rápido y sin fragilidad.',
      ),
      CHK('Misión 4: calidad, optimización y publicación.', [
        'Escribe tests unitarios para `ToggleTaskUseCase` y `TasksViewModel` usando `FakeTaskRepository` y `Turbine`',
        'Añade al menos 2 pruebas de interfaz con `createComposeRule()` verificando crear y completar tareas',
        'Activa `isMinifyEnabled = true` y `isShrinkResources = true` en `release` y verifica que no falten reglas en `proguard-rules.pro`',
        'Configura un workflow de GitHub Actions que ejecute `./gradlew lintDebug testDebugUnitTest` en cada push',
        'Genera un `.aab` firmado y súbelo a **Internal Testing** en Google Play Console para probarlo en un dispositivo real',
      ]),
      TIP('🎓 ¡Felicidades! Has recorrido todo el ecosistema Kotlin & Android: desde `val`/`var` y null safety hasta coroutines, Compose, Clean + MVI/MVVM, Room offline-first, Hilt, testing y publicación profesional.'),
    ]),
  ],
};

export default world;
