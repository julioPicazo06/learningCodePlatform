import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W, WARN } from '../../helpers';

const world: World = {
  id: 'kt-avanzado',
  emoji: '🌲',
  color: '#a37bff',
  level: 'Avanzado',
  title: 'Bosque Avanzado y Concurrencia',
  desc: 'Scope functions, delegados, DSLs, inline/reified, coroutines estructuradas y Flow reactivo.',
  lessons: [
    L('scope-functions', 'Scope functions: let, run, with, apply, also', [
      T('<p>Kotlin ofrece cinco <b>scope functions</b> para ejecutar bloques sobre un objeto de forma concisa. Todas hacen lo mismo a nivel técnico, pero cambian en dos ejes:</p><ul><li><b>Referencia al objeto</b>: <code>this</code> (<code>run</code>, <code>with</code>, <code>apply</code>) frente a <code>it</code> (<code>let</code>, <code>also</code>).</li><li><b>Valor de retorno</b>: el propio objeto (<code>apply</code>, <code>also</code>) frente al resultado de la lambda (<code>let</code>, <code>run</code>, <code>with</code>).</li></ul>'),
      C(S`
data class RequestConfig(var url: String = "", var timeoutMs: Long = 5_000)

// apply: configura con 'this' y devuelve el mismo objeto
val config = RequestConfig().apply {
    url = "https://api.devquest.app"
    timeoutMs = 10_000
}

// also: efecto secundario (logs, analytics) sin alterar el objeto devuelto
val user = createUser("Elena").also { println("Creado: ¤{it.id}") }

// let: transformar o ejecutar solo si no es null
val length = nullableEmail?.let { it.trim().length } ?: 0

// with: agrupar llamadas sobre un objeto ya existente
val summary = with(config) { "GET $url ($timeoutMs ms)" }
`, 'ScopeFunctions.kt'),
      M('Relaciona cada scope function con cómo accede al objeto y qué devuelve.', [
        ['`apply`', 'Usa `this` y devuelve el objeto receptor'],
        ['`also`', 'Usa `it` y devuelve el objeto receptor'],
        ['`let`', 'Usa `it` y devuelve el resultado de la lambda'],
        ['`run`', 'Usa `this` y devuelve el resultado de la lambda (llamada como extensión)'],
        ['`with`', 'Usa `this` y devuelve el resultado de la lambda (recibe el objeto por argumento)'],
      ]),
      CMP(
        '¿Qué código usa las scope functions de forma clara y legible?',
        S`
val intent = Intent(context, DetailActivity::class.java).apply {
    putExtra("TASK_ID", taskId)
}
`,
        S`
val intent = Intent(context, DetailActivity::class.java).let {
    it.apply { putExtra("TASK_ID", taskId) }.also { i -> return@let i }
}
`,
        'a',
        'Anidar varias scope functions oscurece qué es `this` y qué es `it`. Usa `apply` directo cuando quieras configurar y devolver el objeto.',
      ),
      Q(
        'Tienes un objeto ya creado y quieres registrar un log en medio de una cadena de llamadas sin cambiar el valor devuelto. ¿Cuál eliges?',
        ['`let`', '`with`', '`also`', '`run`'],
        2,
        '`also` recibe el objeto como `it`, ejecuta tu efecto secundario y devuelve el objeto original intacto.',
      ),
    ]),

    L('delegates', 'Property delegates y delegación con by', [
      T('<p>La palabra clave <code>by</code> permite delegar la lectura y escritura de una propiedad a otro objeto, o incluso delegar todos los métodos de una <code>interface</code> en otra implementación (patrón <i>Decorator</i> sin boilerplate).</p><p>En la librería estándar destacan <code>lazy</code> (calcula una sola vez al primer acceso) y <code>Delegates.observable</code> (reacciona tras cada cambio).</p>'),
      C(S`
import kotlin.properties.Delegates

class SettingsScreen {
    // Se calcula una sola vez cuando se lee por primera vez (thread-safe por defecto)
    val formatter by lazy { java.text.NumberFormat.getCurrencyInstance() }

    var theme by Delegates.observable("light") { _, old, new ->
        println("Tema cambiado: $old -> $new")
    }
}

interface Logger { fun log(msg: String) }
class ConsoleLogger : Logger { override fun log(msg: String) = println(msg) }

// Delegación de interfaz: TaggedLogger hereda el comportamiento sin herencia de clase
class TaggedLogger(private val tag: String, base: Logger) : Logger by base {
    override fun log(msg: String) = println("[$tag] $msg")
}
`, 'Delegates.kt'),
      F('Declara una propiedad perezosa y otra observable.', S`
val heavyCache by [[lazy]] { buildCache() }
var status by Delegates.[[observable]]("IDLE") { _, old, new ->
    println("$old -> $new")
}
`, ['remember', 'lateinit', 'derived']),
      Q(
        '¿Cuándo se ejecuta el bloque de `val db by lazy { openDb() }`?',
        [
          'En cuanto se instancia la clase contenedora',
          'La primera vez que alguien lee `db`, y luego reutiliza el valor cacheado',
          'Cada vez que alguien lee `db`',
          'En un hilo secundario automáticamente antes del constructor',
        ],
        1,
        '`by lazy` difiere la inicialización hasta la primera lectura y memoriza el resultado para accesos posteriores.',
      ),
      SORT('Clasifica cada caso según el tipo de delegación ideal.', ['by lazy', 'Delegates.observable', 'Interface by'], [
        ['Inicializar un parser pesado solo si el usuario abre la pestaña avanzada', 0],
        ['Lanzar un callback cada vez que cambia el valor de una propiedad `var`', 1],
        ['Envolver un `TaskRepository` para añadir métricas sin reescribir todos sus métodos', 2],
        ['Calcular una expresión regular costosa una sola vez bajo demanda', 0],
      ]),
    ]),

    L('dsl-inline', 'DSLs con lambdas con receiver, inline y reified', [
      T('<p>Una <b>lambda con receptor</b> (<code>MenuBuilder.() -&gt; Unit</code>) permite llamar métodos de un objeto directamente dentro de las llaves como si estuvieras dentro de la clase: así funcionan Compose, Gradle Kotlin DSL y Ktor.</p><p>Combinado con <code>inline</code> evitas crear instancias de funciones en runtime y habilitas <code>reified T</code> para conservar el tipo genérico en ejecución.</p>'),
      C(S`
class MenuBuilder {
    private val entries = mutableListOf<String>()
    fun item(label: String) { entries += label }
    fun build(): List<String> = entries.toList()
}

inline fun buildMenu(block: MenuBuilder.() -> Unit): List<String> =
    MenuBuilder().apply(block).build()

inline fun <reified T> List<*>.filterIsType(): List<T> =
    filterIsInstance<T>()

val menu = buildMenu {
    item("Inicio")
    item("Ajustes")
}
`, 'DslAndInline.kt'),
      O('Ordena los pasos para definir una función DSL que construye una consulta.', [
        'class QueryBuilder {',
        '    var limit: Int = 20',
        '    var query: String = ""',
        '}',
        'inline fun buildQuery(block: QueryBuilder.() -> Unit): QueryBuilder =',
        '    QueryBuilder().apply(block)',
      ]),
      Q(
        '¿Por qué `reified T` solo puede usarse en funciones `inline`?',
        [
          'Porque al copiar el cuerpo en el punto de llamada, el compilador sustituye `T` por la clase real evitando el type erasure de la JVM',
          'Porque `inline` convierte automáticamente la función en `suspend`',
          'Porque obliga a que `T` herede de `Any?`',
          'Porque genera una clase anónima en `companion object`',
        ],
        0,
        'En bytecode JVM los genéricos se borran en runtime; `inline` inserta el código en la llamada donde el tipo concreto sí se conoce.',
      ),
      BUG(
        'Esta función genérica no compila por borrado de tipos (type erasure). ¿Qué línea falla?',
        S`
fun <T> isInstanceOf(value: Any): Boolean {
    return value is T
}
`,
        2,
        'En una función normal, `T` se borra en runtime y `value is T` es inválido. Márcala como `inline fun <reified T>`.',
      ),
    ]),

    L('coroutines', 'Coroutines básicas: suspend, async y Dispatchers', [
      T('<p>Una función <code>suspend</code> puede pausar su ejecución sin bloquear el hilo (por ejemplo en espera de red) y reanudarse después. Usa <code>launch</code> cuando solo quieres lanzar trabajo (<code>Job</code>) y <code>async</code> cuando necesitas un resultado paralelo (<code>Deferred&lt;T&gt;</code>) con <code>await()</code>.</p><p>Prueba en el simulador la diferencia entre ejecución secuencial y paralela con <code>async</code>:</p>'),
      W('async'),
      C(S`
import kotlinx.coroutines.*

suspend fun loadDashboard(api: Api): Dashboard = coroutineScope {
    val profileDeferred = async { api.fetchProfile() }     // arranca en paralelo
    val tasksDeferred = async { api.fetchTasks() }         // arranca en paralelo

    val heavy = withContext(Dispatchers.Default) {
        computeStats(tasksDeferred.await())
    }
    Dashboard(profile = profileDeferred.await(), stats = heavy)
}
`, 'Coroutines.kt'),
      M('Relaciona cada pieza de Kotlin Coroutines con su rol.', [
        ['`Dispatchers.Main`', 'Hilo principal para actualizar UI en Android'],
        ['`Dispatchers.IO`', 'Pool optimizado para red, discos y Room'],
        ['`Dispatchers.Default`', 'Pool limitado por núcleos para cálculos intensivos de CPU'],
        ['`launch`', 'Inicia una coroutine que devuelve un `Job` sin valor de retorno'],
        ['`async`', 'Inicia una coroutine que devuelve un `Deferred<T>` para esperar con `await()`'],
      ]),
      CMP(
        'Quieres descargar usuario y notificaciones en paralelo. ¿Qué versión corre realmente en paralelo?',
        S`
val user = async { api.fetchUser() }.await()
val alerts = async { api.fetchAlerts() }.await()
`,
        S`
val userDef = async { api.fetchUser() }
val alertsDef = async { api.fetchAlerts() }
val (user, alerts) = userDef.await() to alertsDef.await()
`,
        'b',
        'Llamar `.await()` inmediatamente tras cada `async` espera a que termine el primero antes de lanzar el segundo.',
      ),
      Q(
        'Estás en `Dispatchers.Main` y llamas a `withContext(Dispatchers.IO) { db.query() }`. ¿En qué hilo sigue la línea siguiente?',
        [
          'Se queda en `Dispatchers.IO` para siempre',
          'En un hilo aleatorio del pool `Default`',
          'Depende de si `query()` tardó más de 100 ms',
          'Vuelve automáticamente a `Dispatchers.Main`',
        ],
        3,
        '`withContext` cambia de contexto solo para su bloque y restaura el dispatcher previo al terminar.',
      ),
    ]),

    L('concurrencia-estructurada', 'Concurrencia estructurada, Job y cancelación', [
      T('<p>En <b>concurrencia estructurada</b> toda coroutine pertenece a un <code>CoroutineScope</code>: si el padre se cancela (ej. el usuario sale de la pantalla y muere el <code>ViewModel</code>), todos los hijos se cancelan automáticamente.</p><p>La cancelación es <b>cooperativa</b>: bucles intensivos deben comprobar <code>ensureActive()</code> y nunca debes capturar <code>CancellationException</code> sin relanzarla. Juega con el simulador:</p>'),
      W('taskgroup'),
      C(S`
suspend fun loadHomeSections(api: HomeApi) = supervisorScope {
    // Si una sección falla, la otra puede sobrevivir gracias a supervisorScope
    val banners = async { api.banners() }
    val feed = async { api.feed() }

    runCatching { banners.await() } to runCatching { feed.await() }
}

suspend fun processItems(items: List<Item>) = coroutineScope {
    for (item in items) {
        ensureActive()      // coopera con la cancelación si el scope fue cancelado
        transform(item)
    }
}
`, 'StructuredConcurrency.kt'),
      WARN('Capturar <code>catch (e: Exception)</code> dentro de una coroutine atrapa también <code>CancellationException</code>. Si no la relanzas, la coroutine ignorará la cancelación y seguirá ejecutándose en vano.'),
      BUG(
        'Este bloque rompe silenciosamente la cancelación de coroutines cuando `api.sync()` se cancela. ¿Qué línea es responsable?',
        S`
suspend fun syncData(api: SyncApi): Boolean {
    return try {
        api.sync()
        true
    } catch (e: Exception) {
        false
    }
}
`,
        5,
        'Capturar `Exception` genérico atrapa `CancellationException`. Debes relanzarla (`if (e is CancellationException) throw e`) o capturar excepciones específicas.',
      ),
      Q(
        '¿Qué diferencia a `supervisorScope` de `coroutineScope` cuando una tarea hija lanza una excepción?',
        [
          '`supervisorScope` reintenta automáticamente la tarea 3 veces',
          'En `supervisorScope` el fallo de un hijo no cancela automáticamente a sus hermanos ni al padre',
          'En `coroutineScope` los hijos corren de forma secuencial',
          '`supervisorScope` ignora la cancelación del scope padre',
        ],
        1,
        'Con `supervisorScope`, los hijos fallan de manera independiente (ideal cuando cargas secciones paralelas en una pantalla).',
      ),
    ]),

    L('flow', 'Flow: flujos asíncronos fríos', [
      T('<p>Un <code>Flow&lt;T&gt;</code> representa una secuencia de valores emitidos de forma asíncrona a lo largo del tiempo. Es <b>frío</b>: el bloque productor no empieza a ejecutarse hasta que alguien llama a una operación terminal como <code>collect</code> o <code>first</code>.</p><p>Explora en el diagrama interactivo cómo transforman los datos operadores como <code>map</code>, <code>filter</code> o <code>debounce</code>:</p>'),
      W('flow'),
      C(S`
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.*

fun searchResults(queries: Flow<String>, api: SearchApi): Flow<List<String>> =
    queries
        .debounce(300)
        .map { it.trim() }
        .filter { it.length >= 2 }
        .distinctUntilChanged()
        .flatMapLatest { query ->
            flow { emit(api.search(query)) }
        }
        .catch { emit(emptyList()) }
        .flowOn(Dispatchers.IO)
`, 'FlowOperators.kt'),
      M('Relaciona cada operador de `Flow` con lo que hace.', [
        ['`debounce(300)`', 'Espera 300 ms de silencio antes de dejar pasar el último valor'],
        ['`flatMapLatest`', 'Cancela el flujo interno anterior si llega un nuevo valor'],
        ['`distinctUntilChanged`', 'Omite emisiones repetidas consecutivas'],
        ['`flowOn(Dispatchers.IO)`', 'Cambia el dispatcher de los operadores situados aguas arriba'],
        ['`catch`', 'Intercepta excepciones lanzadas en operadores anteriores'],
      ]),
      Q(
        'En el pipeline `flow { emit(1) }.map { it * 2 }.flowOn(Dispatchers.IO).collect { render(it) }`, ¿dónde corre `collect`?',
        [
          'En `Dispatchers.IO`',
          'En `Dispatchers.Default`',
          'En el contexto/dispatcher del colector que llamó a `collect`',
          'Siempre en un hilo nuevo por cada emisión',
        ],
        2,
        '`flowOn` solo cambia el hilo de los operadores que están **por encima** (`flow` y `map`), respetando siempre el contexto del colector.',
      ),
    ]),

    L('stateflow-sharedflow', 'StateFlow, SharedFlow y recolección segura', [
      T('<p><code>StateFlow</code> y <code>SharedFlow</code> son flujos <b>calientes</b> (existen y emiten independientemente de los colectores):</p><ul><li><code>StateFlow&lt;T&gt;</code> guarda siempre un estado actual inicializado, conflata valores iguales y es perfecto para el <b>UiState</b> de una pantalla.</li><li><code>SharedFlow&lt;T&gt;</code> no requiere valor inicial y sirve para eventos multicast o puntuales (aunque para eventos de UI de un único consumidor también es común <code>Channel</code>).</li></ul>'),
      C(S`
class TasksViewModel(repo: TaskRepository) : ViewModel() {
    val uiState: StateFlow<List<Task>> = repo.observeTasks()
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = emptyList()
        )

    private val _events = MutableSharedFlow<String>()
    val events: SharedFlow<String> = _events.asSharedFlow()
}
`, 'StateAndSharedFlow.kt'),
      SORT('Elige `StateFlow` o `SharedFlow` según cada necesidad.', ['StateFlow', 'SharedFlow'], [
        ['Representar el estado actual visible en pantalla (lista, loading, error)', 0],
        ['Emitir un aviso puntual de error o evento broadcast a múltiples suscriptores', 1],
        ['Necesitar leer `.value` de forma síncrona en cualquier momento', 0],
        ['Emitir dos eventos idénticos seguidos sin que el segundo sea descartado', 1],
      ]),
      CMP(
        '¿Cómo debe exponer un `ViewModel` su estado hacia la UI?',
        S`
private val _uiState = MutableStateFlow(HomeUiState())
val uiState: StateFlow<HomeUiState> = _uiState.asStateFlow()
`,
        S`
val uiState = MutableStateFlow(HomeUiState())
`,
        'a',
        'Encapsular con `asStateFlow()` impide que la UI mute el estado directamente desde fuera del `ViewModel`.',
      ),
      Q(
        '¿Por qué se recomienda `SharingStarted.WhileSubscribed(5_000)` al usar `stateIn` en Android?',
        [
          'Porque obliga a esperar 5 segundos antes de emitir el primer dato',
          'Mantiene vivo el flujo 5 segundos durante rotaciones de pantalla, pero cancela el upstream si la app queda en segundo plano',
          'Porque evita tener que pasar un `initialValue`',
          'Porque transforma automáticamente un `StateFlow` en `SharedFlow`',
        ],
        1,
        'Ese margen de 5 segundos evita reiniciar queries/red al rotar el teléfono, pero ahorra recursos cuando el usuario sale de la app.',
      ),
    ]),
  ],
};

export default world;
