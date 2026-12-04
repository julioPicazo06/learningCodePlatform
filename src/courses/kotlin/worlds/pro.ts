import type { World } from '../../../types';
import { A, BUG, C, CMP, F, L, M, Q, S, SORT, T, W } from '../../helpers';

const world: World = {
  id: 'kt-pro',
  emoji: '🧰',
  color: '#2ed3e6',
  level: 'Experto+',
  title: 'Arsenal Android Pro',
  desc: 'Gradle Kotlin DSL, Version Catalogs, KSP, Hilt, modularización, Retrofit/OkHttp, Coil y Ktor.',
  lessons: [
    L('gradle-ksp', 'Gradle Kotlin DSL, Version Catalogs y KSP', [
      T('<p>Los proyectos Android modernos usan <b>Gradle Kotlin DSL</b> (<code>build.gradle.kts</code>) y <b>Version Catalogs</b> (<code>gradle/libs.versions.toml</code>) para centralizar dependencias y compartir versiones entre módulos.</p><p>Además, <b>KSP</b> (Kotlin Symbol Processing) sustituye al antiguo <code>kapt</code> para generadores como Room, Hilt o Moshi, analizando Kotlin directamente hasta 2x más rápido.</p>'),
      C(S`
[versions]
room = "2.6.1"
ksp = "2.0.21-1.0.27"

[libraries]
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }

[plugins]
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
`, 'gradle/libs.versions.toml', 'plain'),
      C(S`
plugins {
    alias(libs.plugins.ksp)
}

dependencies {
    implementation(libs.androidx.room.runtime)
    ksp(libs.androidx.room.compiler)
}
`, 'app/build.gradle.kts', 'kotlin'),
      Q(
        '¿Por qué los proyectos Kotlin modernos reemplazan `kapt` por `KSP`?',
        [
          'Porque `kapt` solo funciona en Java 8 y no en Android',
          'Porque KSP reemplaza completamente a Gradle y a Kotlin',
          'Porque KSP procesa código Kotlin directamente sin generar stubs de Java, acelerando el build',
          'Porque `KSP` elimina la necesidad de `build.gradle.kts`',
        ],
        2,
        '`kapt` generaba stubs Java intermedios muy costosos; `KSP` entiende las APIs de Kotlin de forma nativa.',
      ),
      CMP(
        'Gestionas 8 módulos Gradle que usan Compose y Room. ¿Qué configuración evita versiones desalineadas?',
        S`
// En cada módulo:
implementation("androidx.room:room-runtime:2.6.1")
`,
        S`
// En gradle/libs.versions.toml centralizado:
implementation(libs.androidx.room.runtime)
`,
        'b',
        'El Version Catalog (`libs.versions.toml`) ofrece autocompletado tipado y un único punto para actualizar versiones.',
      ),
    ]),

    L('hilt-di', 'Inyección de dependencias con Hilt', [
      T('<p>La <b>inyección de dependencias</b> entrega a cada clase lo que necesita desde fuera en lugar de crearlo dentro, clave para testear con dobles y desacoplar implementaciones.</p><p><b>Hilt</b> genera el grafo en tiempo de compilación sobre Dagger con scopes integrados en el ciclo de vida de Android. Explora cómo fluyen los bindings:</p>'),
      A('hilt-di'),
      C(S`
@HiltAndroidApp
class TareasProApp : Application()

@Module
@InstallIn(SingletonComponent::class)
abstract class DataModule {
    @Binds
    @Singleton
    abstract fun bindTaskRepository(impl: OfflineTaskRepository): TaskRepository
}

@HiltViewModel
class TasksViewModel @Inject constructor(
    private val repo: TaskRepository
) : ViewModel()
`, 'HiltSetup.kt'),
      SORT('¿Qué anotación de Hilt corresponde a cada caso?', ['@Inject constructor', '@Binds', '@Provides'], [
        ['Inyectar dependencias en una clase propia o `@HiltViewModel`', 0],
        ['Enlazar una interfaz (`TaskRepository`) con su implementación (`OfflineTaskRepository`)', 1],
        ['Construir un objeto de librería externa como `Retrofit` o `OkHttpClient`', 2],
        ['Construir un `UseCase` propio sin interfaces envolventes', 0],
      ]),
      F('Configura un ViewModel inyectable con Hilt.', S`
[[@HiltViewModel]]
class DetailViewModel [[@Inject]] constructor(
    private val repo: TaskRepository
) : ViewModel()
`, ['@AndroidEntryPoint', '@Provides', '@Singleton']),
      Q(
        '¿Qué diferencia hay entre `@Binds` y `@Provides` en un módulo de Hilt?',
        [
          '`@Binds` es una función abstracta que enlaza una interfaz a una implementación inyectable sin boilerplate extra; `@Provides` instancia objetos externos manualmente',
          '`@Provides` solo funciona en tests y `@Binds` solo en Release',
          '`@Binds` crea siempre un singleton aunque no lo pidas',
          'Son exactamente equivalentes y requieren ambos un cuerpo de función',
        ],
        0,
        'Usa `@Binds` en métodos `abstract` para mapear interfaz → implementación (genera menos código) y `@Provides` cuando necesites un builder como `Retrofit.Builder()`.',
      ),
    ]),

    L('modularizacion', 'Modularización Gradle en Android', [
      T('<p>Conforme crece una app, separarla en módulos Gradle (<code>:app</code>, <code>:core:model</code>, <code>:core:network</code>, <code>:core:ui</code>, <code>:feature:tasks</code>) permite compilación paralela e incremental, límites de visibilidad con <code>internal</code> y equipos trabajando sin conflictos.</p><p>El grafo debe ser un <b>DAG</b> (sin ciclos) y las features no deben depender entre sí. Resuelve el grafo de módulos:</p>'),
      W('modules'),
      C(S`
// settings.gradle.kts
include(":app")
include(":core:model")
include(":core:database")
include(":core:network")
include(":feature:tasks")
include(":feature:settings")
`, 'settings.gradle.kts', 'kotlin'),
      Q(
        '¿Por qué `:feature:tasks` NO debe depender directamente de `:feature:settings`?',
        [
          'Porque Gradle solo permite un módulo `:feature` por proyecto',
          'Porque crea acoplamiento fuerte y posibles ciclos; la navegación entre features se coordina en `:app` o contratos en `:core`',
          'Porque Compose no puede renderizar pantallas de otro módulo',
          'Porque duplica el tamaño del APK en un 100%',
        ],
        1,
        'Mantener las features independientes habilita compilación en paralelo, reutilización y pruebas aisladas.',
      ),
      CMP(
        '¿Qué estructura protege mejor los detalles internos de Room/Retrofit frente a las pantallas?',
        S`
:feature:tasks depende de :core:domain (modelos e interfaces);
:core:data implementa :core:domain usando internal para DAOs y DTOs.
`,
        S`
Un único módulo :app donde cualquier Composable importa directamente TaskDao y TaskDto.
`,
        'a',
        'Modularizar + usar `internal` impide atajos indebidos desde la UI hacia detalles de persistencia o red.',
      ),
    ]),

    L('networking', 'Red: Retrofit + OkHttp + kotlinx.serialization', [
      T('<p>El stack de red más extendido en Android combina <b>OkHttp</b> (interceptores de auth, logging, <code>Authenticator</code> para refresh de token), <b>Retrofit</b> (interfaces <code>suspend</code> declarativas) y <b>kotlinx.serialization</b> (multiplataforma, sin reflexión y respetuoso con null safety).</p><p>Ante fallos transitorios (503, timeouts), implementa reintentos con <b>exponential backoff</b>. Simúlalo abajo:</p>'),
      W('backoff'),
      C(S`
@Serializable
data class TaskDto(val id: String, val title: String, val done: Boolean)

interface TaskApi {
    @GET("tasks")
    suspend fun getTasks(): List<TaskDto>
}

class AuthInterceptor(private val tokenProvider: () -> String?) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val token = tokenProvider()
        val request = chain.request().newBuilder().apply {
            if (token != null) header("Authorization", "Bearer $token")
        }.build()
        return chain.proceed(request)
    }
}
`, 'NetworkStack.kt'),
      BUG(
        'Esta función de reintentos aplica backoff incluso cuando el servidor responde `400 Bad Request` o `404`, y además puede capturar `CancellationException`. ¿Qué línea origina el problema?',
        S`
suspend fun <T> retryRequest(block: suspend () -> T): T {
    repeat(3) { attempt ->
        try {
            return block()
        } catch (e: HttpException) {
            delay(1000L * (attempt + 1))
        }
    }
    return block()
}
`,
        5,
        'Solo debes reintentar errores transitorios (como `5xx` o `IOException`). Reintentar un `400` o `401` sin refresh desperdicia batería y red.',
      ),
      Q(
        '¿Qué ventaja clave aporta `kotlinx.serialization` frente a Gson en código Kotlin?',
        [
          'Ejecuta llamadas HTTP sin necesitar Retrofit ni OkHttp',
          'Reemplaza la base de datos Room automáticamente',
          'No requiere anotar modelos ni crear clases',
          'Respeta null safety y valores por defecto de Kotlin generando código en compilación sin reflexión insegura',
        ],
        3,
        'Gson usa reflexión Java y puede inyectar `null` en propiedades Kotlin no anulables; `kotlinx.serialization` valida tipos y defaults en compilación.',
      ),
    ]),

    L('librerias-criterios', 'Coil, Ktor, Moshi y criterios para elegir librerías', [
      T('<p>Además de Retrofit, el ecosistema Kotlin ofrece excelentes alternativas: <b>Coil</b> para cargar imágenes en Compose usando coroutines, <b>Ktor Client</b> si compartes capa de red en <b>Kotlin Multiplatform (KMP)</b>, y <b>Moshi</b> (con codegen KSP) si prefieres su API JSON sobre JVM.</p><p>Antes de añadir cualquier dependencia, evalúa mantenimiento activo, peso en métodos/tamaño, compatibilidad KMP y licencia.</p>'),
      C(S`
// Coil 3 en Jetpack Compose
@Composable
fun AvatarImage(url: String) {
    AsyncImage(
        model = url,
        contentDescription = "Avatar del usuario",
        modifier = Modifier.size(48.dp).clip(CircleShape)
    )
}

// Ktor Client (JVM / Android / KMP)
val client = HttpClient {
    install(ContentNegotiation) { json() }
}
`, 'CoilAndKtor.kt'),
      M('Relaciona cada librería del ecosistema Kotlin/Android con su especialidad.', [
        ['**Coil**', 'Carga y caché de imágenes integrada con Compose y coroutines'],
        ['**Ktor Client**', 'Cliente HTTP multiplataforma 100% Kotlin (ideal en KMP)'],
        ['**Moshi (KSP)**', 'Parser JSON moderno para JVM/Android con generación de código'],
        ['**Retrofit**', 'Interfaces REST declarativas sobre OkHttp con gran ecosistema'],
        ['**WorkManager**', 'Tareas en segundo plano diferibles y garantizadas tras reiniciar'],
      ]),
      Q(
        'Encuentras una librería pequeña en GitHub cuyo último commit fue hace 4 años y no soporta Kotlin 2.x ni KSP. ¿Qué conviene hacer?',
        [
          'Forzar su versión en Gradle desactivando las advertencias',
          'Evaluar alternativas mantenidas, implementar la funcionalidad nativamente o aislarla tras una interfaz propia si decides adaptarla',
          'Copiar sus archivos `.jar` sin revisar la licencia',
          'Bajar la versión de Kotlin del proyecto completo a 1.5',
        ],
        1,
        'Una dependencia abandonada bloquea actualizaciones de Kotlin, AGP y parches de seguridad.',
      ),
    ]),
  ],
};

export default world;
