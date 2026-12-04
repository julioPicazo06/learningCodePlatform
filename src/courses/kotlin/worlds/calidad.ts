import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, WARN } from '../../helpers';

const world: World = {
  id: 'kt-calidad',
  emoji: '🧪',
  color: '#ff5470',
  level: 'Experto+',
  title: 'Laboratorio de Calidad y Release',
  desc: 'Testing con JUnit, MockK y Turbine, Compose UI Tests, seguridad Android, rendimiento y CI/CD en Play Console.',
  lessons: [
    L('testing-unitario', 'Testing unitario: JUnit, MockK y Coroutines', [
      T('<p>Los tests unitarios de dominio y <code>ViewModel</code> corren en la JVM en milisegundos. Usa <b>Fakes</b> (implementaciones simples en memoria) para probar comportamiento real sin fragilidad, y reserva <b>MockK</b> (<code>coEvery</code>, <code>coVerify</code>) cuando necesites verificar llamadas concretas.</p><p>Para coroutines usa <code>runTest</code> (salta <code>delay()</code> virtualmente) y reemplaza <code>Dispatchers.Main</code> mediante una regla de test.</p>'),
      C(S`
class TasksViewModelTest {
    @get:Rule
    val mainDispatcherRule = MainDispatcherRule()

    @Test
    fun ‵loadTasks carga elementos desde el repositorio‵() = runTest {
        val fakeRepo = FakeTaskRepository(initial = listOf(Task("1", "Test", false)))
        val vm = TasksViewModel(fakeRepo)

        vm.loadTasks()

        assertEquals(1, vm.uiState.value.tasks.size)
    }
}
`, 'TasksViewModelTest.kt'),
      M('Relaciona cada herramienta de testing en Kotlin/Android con su función.', [
        ['**JUnit**', 'Framework base para definir tests y aserciones en JVM'],
        ['**Fake**', 'Implementación funcional ligera (ej. repo en memoria) ideal para ViewModels'],
        ['**MockK**', 'Librería idiomática de mocks Kotlin con soporte para `suspend` (`coEvery`)'],
        ['**`runTest`**', 'Ejecuta coroutines en test con reloj virtual que evita esperas reales'],
        ['**`MainDispatcherRule`**', 'Sustituye `Dispatchers.Main` durante tests JVM sin Android Looper'],
      ]),
      BUG(
        'Este test usa `StandardTestDispatcher()` y falla en la aserción porque la coroutine lanzada dentro de `vm.load()` aún no se ha ejecutado. ¿Qué línea falla por faltar `advanceUntilIdle()` antes?',
        S`
@Test
fun loadTasks_updatesState() = runTest(StandardTestDispatcher()) {
    val vm = TasksViewModel(FakeRepo())
    vm.load()
    assertEquals(2, vm.uiState.value.tasks.size)
}
`,
        5,
        'Con `StandardTestDispatcher`, las coroutines lanzadas se encolan sin ejecutarse de inmediato. Debes llamar a `advanceUntilIdle()` antes de la línea 5.',
      ),
      Q(
        '¿Por qué suele preferirse un `FakeTaskRepository` en memoria frente a configurar muchos `every { ... }` con MockK en tests de ViewModel?',
        [
          'Porque los fakes eliminan la necesidad de ejecutar `runTest`',
          'Porque MockK no funciona con interfaces en Kotlin',
          'Porque un fake prueba comportamiento real de punta a punta y no rompe el test al refactorizar llamadas internas',
          'Porque los fakes generan cobertura del 100% automáticamente',
        ],
        2,
        'Abusar de mocks acopla el test a cómo está implementado el método por dentro; los fakes validan el resultado observable.',
      ),
    ]),

    L('testing-flow-compose', 'Testing de Flow con Turbine y Compose UI Tests', [
      T('<p>Validar múltiples emisiones de un <code>StateFlow</code> o <code>SharedFlow</code> a mano es propenso a condiciones de carrera. <b>Turbine</b> aporta <code>flow.test { awaitItem() }</code> para comprobar cada estado emitido en orden.</p><p>Para pruebas de interfaz en Compose, <code>createComposeRule()</code> busca nodos de accesibilidad/semántica (<code>onNodeWithText</code>, <code>onNodeWithTag</code>) y simula clicks sin depender de coordenadas.</p>'),
      C(S`
// Turbine para StateFlow / Flow
@Test
fun ‵emitir Loading y luego Success‵() = runTest {
    viewModel.uiState.test {
        assertEquals(UiState.Loading, awaitItem())
        viewModel.refresh()
        assertTrue(awaitItem() is UiState.Success)
        cancelAndIgnoreRemainingEvents()
    }
}

// Compose UI Test
@get:Rule
val composeRule = createComposeRule()

@Test
fun ‵mostrar boton y reaccionar al click‵() {
    composeRule.setContent { TaskRow(title = "Comprar pan", onClick = { clicked = true }) }
    composeRule.onNodeWithText("Comprar pan").performClick()
}
`, 'TurbineAndComposeTest.kt'),
      O('Ordena las líneas de un test con Turbine sobre un `StateFlow`.', [
        'viewModel.uiState.test {',
        '    assertEquals(TasksUiState(isLoading = true), awaitItem())',
        '    viewModel.onAddTask("Nueva tarea")',
        '    val updated = awaitItem()',
        '    assertEquals(1, updated.items.size)',
        '    cancelAndIgnoreRemainingEvents()',
        '}',
      ]),
      Q(
        '¿Para qué sirve `cancelAndIgnoreRemainingEvents()` al final de `stateFlow.test { ... }` en Turbine?',
        [
          'Para cerrar un `StateFlow` (que nunca completa) evitando que Turbine falle esperando `awaitComplete()`',
          'Para borrar los datos guardados en Room',
          'Para reintentar el test automáticamente si falla',
          'Para ignorar cualquier excepción lanzada en las aserciones previas',
        ],
        0,
        'Un `StateFlow` es un flujo caliente infinito; indicar explícitamente el fin de la observación evita timeouts o eventos sobrantes no consumidos.',
      ),
      F('Completa el test de Compose UI para verificar que un texto es visible en pantalla.', S`
composeRule.[[onNodeWithText]]("TareasPro").[[assertIsDisplayed]]()
`, ['findViewById', 'isVisible', 'onClick']),
    ]),

    L('seguridad', 'Seguridad Android: Keystore, R8 y Certificate Pinning', [
      T('<p>Nunca guardes tokens en <code>SharedPreferences</code> en texto plano ni incrustes secretos privados en el APK (pueden extraerse fácilmente mediante ingeniería inversa).</p><p>Protege secretos locales con <b>Android Keystore</b> (+ DataStore cifrado con Tink), activa <b>R8/ProGuard</b> en builds <code>release</code> para reducir y ofuscar bytecode, y añade <b>Certificate Pinning</b> con OkHttp en endpoints críticos.</p>'),
      C(S`
// Certificate Pinning en OkHttp
val pinner = CertificatePinner.Builder()
    .add("api.tareaspro.app", "sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=")
    .build()

val okHttp = OkHttpClient.Builder()
    .certificatePinner(pinner)
    .build()

// app/build.gradle.kts (release)
buildTypes {
    release {
        isMinifyEnabled = true
        isShrinkResources = true
        proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
    }
}
`, 'SecuritySetup.kt'),
      SORT('Clasifica cómo debes proteger cada dato en una app Android.', ['Android Keystore / Cifrado', 'DataStore normal', 'No debe vivir en la app'], [
        ['Token JWT de sesión del usuario', 0],
        ['Preferencia de ordenación de tareas', 1],
        ['Clave privada maestra de tu servidor/API', 2],
        ['Clave AES usada para cifrar preferencias locales', 0],
      ]),
      Q(
        'Además de reducir el tamaño del APK/AAB, ¿qué consigue `isMinifyEnabled = true` (R8) en la build `release`?',
        [
          'Cifra automáticamente todas las consultas SQL de Room',
          'Convierte código Compose a XML nativo',
          'Activa Certificate Pinning automáticamente sin configuración',
          'Elimina código muerto, optimiza bytecode y ofusca nombres de clases/métodos dificultando la ingeniería inversa',
        ],
        3,
        'R8 aplica *tree shaking*, optimización y ofuscación en compilación para hacer más ligera y difícil de leer la app publicada.',
      ),
      WARN('Si usas librerías basadas en reflexión (como Retrofit con modelos sin `@Keep` o Gson), configura reglas `-keep` en `proguard-rules.pro` y prueba siempre el build `release` antes de publicar.'),
    ]),

    L('rendimiento', 'Rendimiento: recomposiciones, Baseline Profiles y Macrobenchmark', [
      T('<p>Una arquitectura sólida también debe sentirse fluida a 60/120 fps. En Compose, usa clases inmutables (<code>@Immutable</code>, <code>kotlinx.collections.immutable</code>), revisa conteos de recomposición con el <b>Layout Inspector</b> y aprovecha Strong Skipping en Kotlin 2.0+.</p><p>Para acelerar el arranque en frío y el scroll inicial, genera <b>Baseline Profiles</b> verificados con <b>Macrobenchmark</b>.</p>'),
      C(S`
@RunWith(AndroidJUnit4::class)
class StartupBenchmark {
    @get:Rule
    val benchmarkRule = MacrobenchmarkRule()

    @Test
    fun startupCold() = benchmarkRule.measureRepeated(
        packageName = "com.tareaspro.app",
        metrics = listOf(StartupTimingMetric()),
        iterations = 5,
        startupMode = StartupMode.COLD
    ) {
        pressHome()
        startActivityAndWait()
    }
}
`, 'StartupBenchmark.kt'),
      M('Relaciona cada herramienta de rendimiento Android con lo que diagnostica o mejora.', [
        ['**Layout Inspector**', 'Cuenta recomposiciones y omisiones por Composable en vivo'],
        ['**Baseline Profiles**', 'Precompila AOT rutas críticas de arranque y scroll en Play Store'],
        ['**Macrobenchmark**', 'Mide tiempos reales de arranque y frame timing en dispositivo'],
        ['**LeakCanary**', 'Detecta fugas de memoria de `Activity`, `Fragment` o `View` en debug'],
        ['**Perfetto / System Trace**', 'Analiza hilos, CPU y jank cuadro a cuadro en el sistema'],
      ]),
      CMP(
        'Pasas una lista de etiquetas a un Composable crítico de una lista larga. ¿Qué firma favorece saltar recomposiciones innecesarias?',
        S`
@Composable
fun TagRow(tags: ArrayList<String>) { /* ... */ }
`,
        S`
@Immutable
data class TagUiModel(val tags: ImmutableList<String>)

@Composable
fun TagRow(model: TagUiModel) { /* ... */ }
`,
        'b',
        'Los tipos inmutables (`@Immutable` / `ImmutableList`) garantizan al compilador de Compose que su contenido no mutará inesperadamente.',
      ),
      Q(
        '¿Qué logra incluir un **Baseline Profile** en tu Android App Bundle antes de subirlo a Play Console?',
        [
          'Reduce el consumo de batería desactivando WorkManager',
          'Permite que Android precompile AOT las rutas críticas desde la primera instalación, evitando lag inicial',
          'Cambia la versión mínima de Android a API 35',
          'Elimina la necesidad de usar `LazyColumn` en listas largas',
        ],
        1,
        'Play Store distribuye el Baseline Profile junto al APK para que ART compile con antelación los métodos clave del arranque y navegación.',
      ),
    ]),

    L('cicd-play', 'CI/CD en Android: GitHub Actions, Fastlane y Play Console', [
      T('<p>Automatiza calidad y despliegues para evitar errores manuales: cada pull request debe ejecutar <b>lint</b>, <b>unit tests</b> y compilación en <b>GitHub Actions</b>. En ramas de release se firma un <b>Android App Bundle (.aab)</b> con secretos cifrados y se sube mediante <b>Fastlane</b> (<code>supply</code>) a pistas como <b>Internal Testing</b> antes de un rollout gradual en Google Play Console.</p>'),
      C(S`
name: Android CI
on: [push, pull_request]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: gradle/actions/setup-gradle@v4
      - run: ./gradlew lintDebug testDebugUnitTest
`, '.github/workflows/android-ci.yml', 'yaml'),
      O('Ordena las etapas de un pipeline profesional de CI/CD para Android.', [
        '1. Ejecutar ktlint / Android Lint y unit tests en JVM',
        '2. Ejecutar Compose UI tests y validar compilación release con R8',
        '3. Firmar el Android App Bundle (.aab) con el keystore de subida',
        '4. Publicar automáticamente en Internal Testing con Fastlane',
        '5. Promover a producción con rollout gradual (10% -> 50% -> 100%)',
      ], false),
      Q(
        '¿Por qué Google Play distribuye tus apps a partir de un `.aab` (Android App Bundle) en lugar de un `.apk` universal?',
        [
          'Porque los `.apk` no soportan Jetpack Compose',
          'Porque el `.aab` desactiva la firma digital de la app',
          'Porque Play Console genera APKs optimizados por arquitectura (ABI), densidad de pantalla e idioma para cada usuario',
          'Porque el `.aab` ejecuta código Kotlin sin compilar a DEX',
        ],
        2,
        'Dynamic Delivery reduce el tamaño de descarga enviando a cada dispositivo únicamente los recursos y binarios nativos que necesita.',
      ),
    ]),
  ],
};

export default world;
