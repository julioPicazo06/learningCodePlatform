import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, TIP, WARN } from '../../helpers';

const world: World = {
  id: 'kt-tipos',
  emoji: '🏔️',
  color: '#4aa8ff',
  level: 'Intermedio',
  title: 'Valle de Tipos y Modelos',
  desc: 'Clases, data classes, sealed hierarchies, value classes, genéricos con varianza, extensiones y Result.',
  lessons: [
    L('clases-constructores', 'Clases, propiedades y constructores', [
      T('<p>En Kotlin una clase se define con <code>class</code> y suele llevar su <b>constructor primario</b> en la misma cabecera. Si antepones <code>val</code> o <code>var</code> al parámetro, se convierte automáticamente en propiedad de la clase.</p><p>Puedes validar invariantes en bloques <code>init</code> (que se ejecutan en orden de aparición junto a las propiedades) y proteger mutaciones con <code>private set</code>.</p>'),
      C(S`
class BankAccount(
    val owner: String,
    initialBalance: Double = 0.0        // parámetro simple (no propiedad)
) {
    var balance: Double = initialBalance
        private set                     // lectura pública, escritura solo interna

    val isEmpty: Boolean
        get() = balance <= 0.0          // propiedad calculada

    init {
        require(initialBalance >= 0.0) { "El saldo inicial no puede ser negativo" }
    }

    fun deposit(amount: Double) {
        if (amount > 0) balance += amount
    }
}
`, 'BankAccount.kt'),
      F('Declara una propiedad en el constructor primario y limita la escritura de otra.', S`
class ScoreBoard([[val]] player: String) {
    var points: Int = 0
        [[private set]]
}
`, ['let', 'final', 'protected get']),
      Q(
        'Si escribes `class User(name: String)` sin `val` ni `var`, ¿dónde puedes usar `name`?',
        [
          'Desde cualquier parte fuera de la clase con `user.name`',
          'Solo dentro de bloques `init` e inicializadores de propiedades',
          'En ningún sitio, es un error de sintaxis',
          'Únicamente dentro de métodos `companion object`',
        ],
        1,
        'Sin `val` o `var`, `name` es solo un parámetro del constructor disponible durante la inicialización, no una propiedad almacenada.',
      ),
      BUG(
        'Este código no compila por el orden de inicialización en Kotlin. ¿Qué línea falla?',
        S`
class UserProfile(rawName: String) {
    init {
        println("Creando perfil para $displayName")
    }
    val displayName = rawName.trim()
}
`,
        3,
        'Los bloques `init` y los inicializadores se ejecutan en orden secuencial. `displayName` aún no existe en la línea 3.',
      ),
    ]),

    L('data-object', 'Data classes, object y companion object', [
      T('<p>Para modelar datos puros usa <code>data class</code>: el compilador genera automáticamente <code>equals</code>, <code>hashCode</code>, <code>toString</code>, <code>copy</code> y destructuring (<code>componentN</code>).</p><p>Cuando necesites una única instancia global segura entre hilos usa <code>object</code>, y para miembros ligados a la clase (en lugar de <code>static</code>) usa <code>companion object</code>.</p>'),
      C(S`
data class Task(
    val id: String,
    val title: String,
    val isDone: Boolean = false
) {
    companion object {
        fun empty(id: String) = Task(id = id, title = "")
    }
}

object AppDefaults {
    const val MAX_TITLE_LENGTH = 80
}

val t1 = Task(id = "1", title = "Leer docs")
val t2 = t1.copy(isDone = true)             // copia inmutable modificando un campo
val (id, title) = t2                        // destructuring declaration
`, 'TaskModels.kt'),
      M('Relaciona cada pieza de Kotlin con su propósito.', [
        ['`data class`', 'Modelos de valor con `equals`, `copy` y destructuring automáticos'],
        ['`copy(...)`', 'Crea una nueva instancia cambiando solo ciertas propiedades'],
        ['`object`', 'Declara un singleton inicializado de forma lazy y thread-safe'],
        ['`companion object`', 'Agrupa fábricas o constantes asociadas al nombre de la clase'],
      ]),
      CMP(
        'Necesitas actualizar solo `isDone` en un `Task` manteniendo la inmutabilidad. ¿Qué opción es mejor?',
        S`
val updated = Task(
    id = current.id,
    title = current.title,
    isDone = true
)
`,
        S`
val updated = current.copy(isDone = true)
`,
        'b',
        '`copy()` evita errores al olvidar campos nuevos si la `data class` crece en el futuro.',
      ),
      Q(
        '¿Qué propiedades de una `data class` intervienen en `equals()`, `hashCode()` y `copy()`?',
        [
          'Todas las declaradas en el cuerpo y en el constructor',
          'Solo las propiedades marcadas con `var`',
          'Únicamente las declaradas en el constructor primario',
          'Ninguna si no implementas `Comparable`',
        ],
        2,
        'Solo las propiedades del constructor primario participan en los métodos autogenerados de una `data class`.',
      ),
    ]),

    L('herencia-interfaces', 'Herencia, abstract e interfaces', [
      T('<p>En Kotlin todas las clases y métodos son <b>cerrados (<code>final</code>) por defecto</b> para favorecer la composición. Si quieres permitir herencia debes marcar la clase y los métodos sobrescribibles con <code>open</code>, o declarar una clase base <code>abstract</code>.</p><p>Las <code>interface</code> permiten implementar múltiples contratos y pueden incluir implementaciones por defecto sin almacenar estado propio en campos.</p>'),
      C(S`
interface Notifier {
    val channelName: String
    fun send(message: String)
    fun sendUrgent(message: String) = send("[URGENTE] $message")
}

abstract class BaseSyncJob(protected val tag: String) {
    abstract suspend fun execute()
    open fun onFinished() { println("[$tag] terminado") }
}

class EmailNotifier : Notifier {
    override val channelName = "Email"
    override fun send(message: String) = println("Enviando por $channelName: $message")
}
`, 'HerenciaInterfaces.kt'),
      BUG(
        'Este código no compila al intentar heredar de `BaseTracker`. ¿Qué línea causa el error?',
        S`
class BaseTracker {
    open fun track(event: String) = println(event)
}
class ScreenTracker : BaseTracker() {
    override fun track(event: String) = println("UI: $event")
}
`,
        1,
        'Las clases en Kotlin son `final` por defecto. Debes marcarla como `open class BaseTracker` para poder heredar de ella.',
      ),
      Q(
        '¿Cuál es la diferencia fundamental entre una `abstract class` y una `interface` en Kotlin?',
        [
          'La `abstract class` puede tener constructor y estado en campos; la `interface` no guarda campos de estado y permite herencia múltiple',
          'Una `interface` no puede tener métodos con cuerpo',
          'Las clases abstractas no pueden tener propiedades',
          'No hay diferencia, son sinónimos en Kotlin',
        ],
        0,
        'Una clase solo puede heredar de una `abstract class` (con constructor y estado), pero puede implementar tantas `interface` como necesite.',
      ),
      SORT('Clasifica cada capacidad según dónde está permitida.', ['Solo abstract class', 'Solo interface', 'Ambas'], [
        ['Tener constructor primario con parámetros', 0],
        ['Implementar varias en una misma clase', 1],
        ['Definir métodos con implementación por defecto', 2],
        ['Declarar propiedades con backing field mutable privado', 0],
      ]),
    ]),

    L('sealed', 'Sealed class, sealed interface y when exhaustivo', [
      T('<p>Una jerarquía <code>sealed</code> restringe todas sus subclases directas al mismo módulo y paquete en tiempo de compilación. Así el compilador conoce <b>todos los casos posibles</b> y exige que <code>when</code> sea exhaustivo sin necesidad de <code>else</code>.</p><p>Usa <code>sealed interface</code> cuando no necesites compartir constructor o estado base (permite incluso que un mismo tipo implemente varios contratos sellados).</p>'),
      C(S`
sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

fun render(state: UiState<List<String>>): String = when (state) {
    UiState.Loading -> "Cargando..."
    is UiState.Success -> "Items: ¤{state.data.size}"
    is UiState.Error -> "Error: ¤{state.message}"
}
`, 'UiState.kt'),
      TIP('Usa <code>data object</code> (desde Kotlin 1.9) para estados sin datos dentro de una jerarquía <code>sealed</code>: te da un <code>toString()</code> legible y mejor consistencia en tests.'),
      O('Ordena el manejo exhaustivo de `AuthState` con `when`.', [
        'fun headerText(state: AuthState): String =',
        '    when (state) {',
        '        AuthState.SignedOut -> "Inicia sesión"',
        '        is AuthState.SignedIn -> "Hola, " + state.userId',
        '    }',
      ]),
      CMP(
        'Modelas el estado de una petición de red en pantalla. ¿Qué representación evita estados imposibles?',
        S`
data class ProfileState(
    val isLoading: Boolean = false,
    val user: User? = null,
    val error: String? = null
)
`,
        S`
sealed interface ProfileState {
    data object Loading : ProfileState
    data class Ready(val user: User) : ProfileState
    data class Failed(val error: String) : ProfileState
}
`,
        'b',
        'Con `sealed interface` es imposible estar en `Loading` y tener un `Failed` a la vez; además `when` te avisa si añades un nuevo estado.',
      ),
      Q(
        '¿Qué ocurre si añades una nueva subclase `Empty` a `UiState` y olvidas actualizar el `when` que devuelve un `String`?',
        [
          'Devuelve `null` silenciosamente',
          'Lanza una excepción al arrancar la app',
          'El código no compila hasta cubrir `Empty`',
          'Ignora la nueva subclase y entra en el primer caso',
        ],
        2,
        'Al usarse como expresión sobre una jerarquía `sealed`, el compilador garantiza exhaustividad y detecta ramas faltantes al compilar.',
      ),
    ]),

    L('enums-value-classes', 'Enums y @JvmInline value classes', [
      T('<p>Usa <code>enum class</code> cuando tengas un conjunto fijo de constantes con las mismas propiedades (prioridades, categorías). Desde Kotlin 1.9 prefiere <code>entries</code> en lugar de <code>values()</code> porque no crea un array nuevo en cada llamada.</p><p>Si quieres envolver un tipo primitivo para ganar seguridad de tipos sin penalización de memoria (ej. no confundir <code>UserId</code> con <code>TaskId</code>), usa <code>@JvmInline value class</code>.</p>'),
      C(S`
enum class Priority(val level: Int) {
    LOW(1),
    MEDIUM(2),
    HIGH(3)
}

@JvmInline
value class UserId(val raw: String)

@JvmInline
value class TaskId(val raw: String)

fun assignTask(taskId: TaskId, userId: UserId) {
    val labels = Priority.entries.map { it.name }
    println("Asignando ¤{taskId.raw} a ¤{userId.raw} ($labels)")
}
`, 'DomainTypes.kt'),
      F('Crea un wrapper sin overhead en runtime y recorre el enum de forma moderna.', S`
[[@JvmInline]]
[[value]] class Email(val address: String)

val allPriorities = Priority.[[entries]]
`, ['data', '@Inline', 'values', 'sealed']),
      Q(
        '¿Cuál es la ventaja principal de `@JvmInline value class UserId(val raw: String)` frente a un `typealias UserId = String`?',
        [
          'Permite herencia múltiple entre clases',
          'El compilador impide pasar un `String` o un `TaskId` donde se espera `UserId`, sin crear un objeto extra en la mayoría de casos',
          'Serializa automáticamente a SQLite sin Room',
          'Hace que la propiedad `raw` sea mutable en tiempo de ejecución',
        ],
        1,
        'Un `typealias` es solo otro nombre para `String` y no protege contra intercambios; una `value class` crea un tipo distinto en compilación y suele representarse por su valor subyacente en bytecode.',
      ),
      CMP(
        'Diseñas un repositorio que recibe identificador de usuario y de pedido. ¿Qué firma previene bugs de parámetros intercambiados?',
        S`
suspend fun linkOrder(userId: UserId, orderId: OrderId)
`,
        S`
suspend fun linkOrder(userId: String, orderId: String)
`,
        'a',
        'Con dos `String` seguidos es facilísimo invertir los argumentos sin que el compilador avise.',
      ),
    ]),

    L('genericos-extensiones', 'Genéricos (in/out) y extensiones', [
      T('<p>Con genéricos escribes abstracciones reutilizables y seguras. Kotlin usa <b>varianza en declaración</b>:</p><ul><li><code>out T</code> (<b>covarianza</b>): solo produce/devuelve <code>T</code> (como <code>List&lt;out E&gt;</code>). Un <code>Producer&lt;Cat&gt;</code> es un <code>Producer&lt;Animal&gt;</code>.</li><li><code>in T</code> (<b>contravarianza</b>): solo consume/recibe <code>T</code> (como <code>Comparable&lt;in T&gt;</code>).</li></ul><p>Además, las <b>extensiones</b> añaden funciones o propiedades a tipos existentes sin heredar de ellos (aunque se resuelven estáticamente).</p>'),
      C(S`
interface Producer<out T> {
    fun produce(): T
}

interface Consumer<in T> {
    fun consume(item: T)
}

fun String.isValidEmail(): Boolean = contains("@") && contains(".")
val String.wordCount: Int
    get() = trim().split(Regex("\\s+")).count { it.isNotEmpty() }

val ok = "dev@kotlin.org".isValidEmail()
`, 'GenericsAndExtensions.kt'),
      M('Relaciona cada concepto de genéricos y extensiones con su regla.', [
        ['`out T` (covarianza)', 'El tipo `T` solo aparece como retorno/salida'],
        ['`in T` (contravarianza)', 'El tipo `T` solo aparece como parámetro de entrada'],
        ['`*` (star projection)', 'Cuando no conoces o no importa el argumento de tipo concreto'],
        ['Función de extensión', 'Añade utilidades a un tipo sin modificar su clase; despacho estático'],
      ]),
      BUG(
        'Esta interfaz viola las reglas de varianza de Kotlin. ¿Qué línea falla al compilar?',
        S`
interface Repository<out T> {
    fun getAll(): List<T>
    fun save(item: T)
}
`,
        3,
        '`T` está declarado como `out` (solo salida), así que no puede usarse como parámetro de entrada en `save(item: T)`.',
      ),
      Q(
        'Tienes `open class Animal` y `class Dog : Animal()`. Si defines `fun Animal.sound() = "?"` y `fun Dog.sound() = "Guau"`, ¿qué imprime `val a: Animal = Dog(); println(a.sound())`?',
        ['`Guau`', 'Error de compilación por ambigüedad', 'Lanza `ClassCastException`', '`?`'],
        3,
        'Las funciones de extensión se resuelven **estáticamente** según el tipo declarado de la variable (`Animal`), no polimórficamente en runtime.',
      ),
    ]),

    L('excepciones-result', 'Excepciones, runCatching y Result<T>', [
      T('<p>En Kotlin todas las excepciones son <i>unchecked</i> y <code>try / catch</code> es una <b>expresión</b> que devuelve el valor del bloque que se ejecutó. Para modelar operaciones que pueden fallar de forma funcional existe <code>Result&lt;T&gt;</code> junto a <code>runCatching { ... }</code>.</p>'),
      C(S`
fun parsePort(raw: String): Int = try {
    raw.toInt()
} catch (_: NumberFormatException) {
    8080
}

fun parsePositiveId(raw: String): Result<Int> = runCatching {
    val id = raw.toInt()
    require(id > 0) { "El id debe ser positivo" }
    id
}

val text = parsePositiveId("42").fold(
    onSuccess = { "ID válido: $it" },
    onFailure = { "Error: ¤{it.message}" }
)
`, 'Errors.kt'),
      WARN('Si usas <code>runCatching</code> dentro de una <code>suspend fun</code>, recuerda que también atrapa <code>CancellationException</code>. Relánzala si la excepción es de cancelación o utiliza tipos <code>Result</code> propios en tu dominio.'),
      F('Envuelve una operación riesgosa en `Result` y entrega un valor alternativo si falla.', S`
val port: Int = [[runCatching]] { input.toInt() }
    .[[getOrElse]] { 8080 }
`, ['tryCatch', 'orDefault', 'catch']),
      Q(
        '¿Qué devuelve `parseNumber("abc")` con este código?',
        ['`-1`', '`0`', 'Lanza `NumberFormatException`', '`null`'],
        0,
        '`try/catch` es una expresión: al lanzarse `NumberFormatException` al convertir `"abc"`, la rama `catch` evalúa `-1`.',
        S`
fun parseNumber(s: String): Int = try {
    s.toInt()
} catch (e: NumberFormatException) {
    -1
}
`,
      ),
    ]),
  ],
};

export default world;
