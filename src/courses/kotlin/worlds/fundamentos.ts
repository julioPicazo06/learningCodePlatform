import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, TIP, W, WARN } from '../../helpers';

const world: World = {
  id: 'kt-fundamentos',
  emoji: '🌱',
  color: '#3ddc97',
  level: 'Básico',
  title: 'Isla Fundamentos Kotlin',
  desc: 'Variables val/var, tipos, null safety, control de flujo, funciones, lambdas y colecciones.',
  lessons: [
    L('val-var', 'Variables y constantes: val vs var', [
      T('<p>En Kotlin declaras referencias con dos palabras clave:</p><ul><li><code>val</code> → <b>solo lectura</b> (<i>value</i>): una vez asignada no puede reasignarse.</li><li><code>var</code> → <b>variable</b> (<i>variable</i>): permite reasignar su valor después.</li></ul><p>Kotlin deduce el tipo automáticamente gracias a la <b>inferencia de tipos</b>. Regla de oro: empieza siempre con <code>val</code> y usa <code>var</code> únicamente si necesitas cambiar la referencia.</p>'),
      C(S`
val language = "Kotlin"     // String inferido (no se puede reasignar)
var lives = 3               // Int inferido
lives -= 1                  // ✅ permitido

// language = "Java"        // ❌ Error de compilación: val cannot be reassigned
val maxScore: Int = 100     // Tipo explícito opcional
`, 'Variables.kt'),
      TIP('Ojo con el matiz: <code>val</code> hace inmutable la <b>referencia</b>, no necesariamente el objeto al que apunta. Si guardas una lista mutable en un <code>val</code>, su contenido sí puede cambiar.'),
      F('Declara una referencia de solo lectura y una variable mutable.', S`
[[val]] appName = "DevQuest"
[[var]] level = 1
level = 2
`, ['let', 'const', 'mut']),
      Q(
        '¿Qué ocurre al intentar compilar este código?',
        [
          'Compila y `score` termina valiendo 15',
          'Compila, pero `score` sigue valiendo 10',
          'Error de compilación: `val` no puede reasignarse',
          'Lanza una excepción en tiempo de ejecución',
        ],
        2,
        'Las referencias declaradas con `val` son de solo lectura; el compilador bloquea cualquier reasignación antes de ejecutar.',
        S`
val score = 10
score = 15
`,
      ),
      CMP(
        'Quieres guardar el nombre del usuario que no cambiará en esta función y un contador que sí incrementa. ¿Qué versión es más idiomática?',
        S`
var userName = "Elena"
var attempts = 0
attempts++
`,
        S`
val userName = "Elena"
var attempts = 0
attempts++
`,
        'b',
        'Usar `val` para `userName` comunica intención y evita reasignaciones accidentales.',
      ),
    ]),

    L('tipos-templates', 'Tipos básicos y String templates', [
      T('<p>Los tipos básicos en Kotlin son objetos optimizados (<code>Int</code>, <code>Long</code>, <code>Double</code>, <code>Float</code>, <code>Boolean</code>, <code>Char</code>, <code>String</code>). A diferencia de Java, Kotlin <b>no hace conversiones numéricas implícitas</b>: debes llamar explícitamente a <code>toDouble()</code>, <code>toInt()</code>, etc.</p><p>Para construir cadenas legibles usa <b>String templates</b> con <code>$variable</code> o <code>${expresión}</code>.</p>'),
      C(S`
val age: Int = 28
val ratio: Double = 1.75
val isReady = true
val letter = 'K'

val name = "Mateo"
println("Hola, $name. El año que viene tendrás ¤{age + 1} años.")

val exact: Double = age.toDouble() / 2      // 14.0 (conversión explícita)
val json = """
    {
      "user": "$name",
      "active": $isReady
    }
""".trimIndent()
`, 'Tipos.kt'),
      Q(
        '¿Qué imprime `println(7 / 2)` en Kotlin?',
        ['`3`', '`3.5`', '`4`', 'Error de compilación'],
        0,
        'Dividir dos `Int` produce una división entera (`3`). Para obtener `3.5` convierte al menos uno con `.toDouble()`.',
      ),
      F('Completa el String template para evaluar una expresión.', S`
val price = 20
val msg = "Total con IVA: [[¤{price * 1.21}]]"
`, ['$price * 1.21', '$(price * 1.21)', '#{price * 1.21}']),
      BUG(
        'Este código no compila en Kotlin. ¿Qué línea tiene el error?',
        S`
val price: Int = 10
val discount: Double = price
val finalPrice = price - discount
`,
        2,
        'Kotlin no convierte `Int` a `Double` de forma implícita. Debes escribir `price.toDouble()`.',
      ),
    ]),

    L('null-safety', 'Null safety: ?, ?., ?: y let', [
      T('<p>Kotlin distingue en el propio sistema de tipos entre referencias que <b>nunca</b> pueden ser <code>null</code> (<code>String</code>) y referencias <b>anulables</b> (<code>String?</code>), eliminando casi por completo el clásico <code>NullPointerException</code>.</p><p>Experimenta con el simulador de <b>null safety</b> y comprueba cómo actúa cada operador según el valor de entrada:</p>'),
      W('nullable'),
      C(S`
var nickname: String? = null

// 1) Safe call (?.) → devuelve Int? (null si nickname es null)
val length: Int? = nickname?.length

// 2) Operador Elvis (?:) → valor por defecto si es null
val display = nickname ?: "Invitado"
val safeLength = nickname?.length ?: 0

// 3) let → ejecuta el bloque solo cuando NO es null
nickname?.let { value ->
    println("Bienvenido, $value")
}

// 4) !! → lanza NullPointerException si es null (¡evítalo!)
`, 'NullSafety.kt'),
      WARN('El operador <code>!!</code> desactiva la seguridad de tipos y provocará un crash si el valor es <code>null</code>. Sustitúyelo siempre por <code>?:</code>, <code>?.let</code> o un retorno temprano.'),
      Q(
        '¿Qué valor y tipo tiene `result` al ejecutar este código?',
        ['`null` de tipo `Int?`', 'Crash con `NullPointerException`', 'Error de compilación', '`0` de tipo `Int`'],
        3,
        'El safe call `?.length` devuelve `null`, y el operador Elvis `?: 0` entrega `0` como `Int` no anulable.',
        S`
val city: String? = null
val result = city?.length ?: 0
`,
      ),
      SORT('Clasifica cada expresión según si es segura frente a `null` o riesgosa / inválida.', ['Segura ✅', 'Riesgo de NPE o error ⚠️'], [
        ['`user?.email ?: "Sin correo"`', 0],
        ['`user!!.email`', 1],
        ['`user?.let { send(it) }`', 0],
        ['`val len = nullableText.length`', 1],
        ['`val len = nullableText?.length ?: 0`', 0],
      ]),
    ]),

    L('control-flujo', 'Control de flujo: if, when, rangos y bucles', [
      T('<p>En Kotlin tanto <code>if</code> como <code>when</code> son <b>expresiones</b> que devuelven un valor (por eso no existe el operador ternario <code>? :</code>). El bloque <code>when</code> sustituye al viejo <code>switch</code>: acepta rangos, múltiples condiciones, comprobaciones de tipo con <code>is</code> y verifica exhaustividad cuando devuelve un resultado.</p>'),
      C(S`
val score = 88

// if como expresión
val status = if (score >= 60) "Aprobado" else "Suspendido"

// when como expresión con rangos
val grade = when (score) {
    in 90..100 -> "A"
    in 80..<90 -> "B"
    60, 61 -> "Por los pelos"
    else -> "C"
}

// Bucles y rangos
for (i in 1..3) println(i)                  // 1, 2, 3
for (i in 0..<3) println(i)                 // 0, 1, 2 (Kotlin 1.9+)
for ((index, item) in listOf("A", "B").withIndex()) {
    println("$index: $item")
}
`, 'ControlFlujo.kt'),
      O('Ordena las líneas para construir una función con `when` como expresión.', [
        'fun classifyAge(age: Int): String = when (age) {',
        '    in 0..12 -> "Infantil"',
        '    in 13..17 -> "Juvenil"',
        '    else -> "Adulto"',
        '}',
      ]),
      Q(
        '¿Por qué Kotlin no incluye el operador ternario `cond ? a : b`?',
        [
          'Porque no permite expresiones condicionales',
          'Porque `if (cond) a else b` ya es una expresión que devuelve un valor',
          'Porque solo existe dentro de Jetpack Compose',
          'Porque se reemplaza siempre por el operador `?:`',
        ],
        1,
        'En Kotlin `if (...) ... else ...` devuelve el resultado de la rama elegida, haciendo innecesario el ternario.',
      ),
      F('Completa el `when` con un rango y la rama por defecto.', S`
fun checkTemp(temp: Int): String = when (temp) {
    [[in]] 18..25 -> "Ideal"
    [[else]] -> "Extrema"
}
`, ['is', 'default', 'switch']),
    ]),

    L('funciones', 'Funciones, argumentos y lambdas', [
      T('<p>Las funciones en Kotlin se declaran con <code>fun</code>. Soportan <b>valores por defecto</b>, <b>argumentos nombrados</b> y sintaxis de expresión única (<code>= ...</code>). Además, las funciones son ciudadanos de primera clase: si el último parámetro es una lambda, puedes sacarla fuera de los paréntesis (<i>trailing lambda</i>).</p>'),
      C(S`
fun formatUser(
    name: String,
    role: String = "Member",
    uppercase: Boolean = false
): String {
    val label = "$name ($role)"
    return if (uppercase) label.uppercase() else label
}

// Argumentos nombrados: muy legibles
val badge = formatUser(name = "Lucía", uppercase = true)

// Single-expression function
fun square(x: Int): Int = x * x

// Orden superior + trailing lambda + it
fun transform(n: Int, op: (Int) -> Int): Int = op(n)
val doubled = transform(5) { it * 2 }       // 10
`, 'Funciones.kt'),
      M('Relaciona cada concepto de funciones con su descripción.', [
        ['Default argument', 'Permite omitir un parámetro usando un valor predefinido'],
        ['Named argument', 'Especifica el nombre del parámetro al invocar la función'],
        ['Trailing lambda', 'Coloca la última lambda fuera de los paréntesis'],
        ['`it`', 'Nombre implícito del parámetro único de una lambda'],
        ['Expression body', 'Función de una línea escrita con `=` en lugar de llaves'],
      ]),
      Q(
        '¿Qué valor devuelve `applyOperation(4) { it + 3 }`?',
        ['`4`', '`12`', '`14`', '`7`'],
        2,
        'La lambda `{ it + 3 }` da `7`, y luego `applyOperation` multiplica ese resultado por `2`, devolviendo `14`.',
        S`
fun applyOperation(x: Int, block: (Int) -> Int): Int = block(x) * 2
`,
      ),
      CMP(
        'Llamas a una función con varios parámetros booleanos y opcionales. ¿Qué llamada es más mantenible?',
        S`
createButton(label = "Guardar", isPrimary = true, isEnabled = false)
`,
        S`
createButton("Guardar", true, false)
`,
        'a',
        'Los argumentos nombrados hacen explícito qué significa cada `Boolean` en el punto de llamada.',
      ),
    ]),

    L('colecciones', 'Colecciones y Sequence', [
      T('<p>La librería estándar separa colecciones de <b>solo lectura</b> (<code>List</code>, <code>Set</code>, <code>Map</code>) de las <b>mutables</b> (<code>MutableList</code>, <code>MutableSet</code>, <code>MutableMap</code>). Con operadores como <code>map</code>, <code>filter</code>, <code>fold</code> y <code>groupBy</code> transformas datos sin bucles manuales.</p><p>Cuando encadenas varias operaciones sobre miles de elementos, <code>asSequence()</code> evalúa elemento por elemento de forma perezosa (<i>lazy</i>) evitando listas intermedias.</p>'),
      C(S`
val items = listOf("kotlin", "compose", "ktor", "kt")
val mutableTags = mutableListOf("ui")
mutableTags.add("android")

val scores = mapOf("Ana" to 95, "Luis" to 82)
val total = listOf(10, 20, 30).fold(0) { acc, n -> acc + n }    // 60

// Eager (crea lista intermedia por cada paso)
val shortUpper = items.filter { it.length > 2 }.map { it.uppercase() }

// Lazy con Sequence (ideal en colecciones grandes o pipelines largos)
val firstMatch = items.asSequence()
    .filter { it.startsWith("k") }
    .map { it.uppercase() }
    .firstOrNull()
`, 'Colecciones.kt'),
      M('Relaciona cada operación de colecciones con lo que produce.', [
        ['`map`', 'Transforma cada elemento conservando el tamaño'],
        ['`filter`', 'Conserva solo los elementos que cumplen el predicado'],
        ['`fold`', 'Acumula todos los elementos partiendo de un valor inicial'],
        ['`associateBy`', 'Construye un `Map` usando una clave derivada de cada elemento'],
        ['`asSequence()`', 'Evalúa transformaciones de forma perezosa sin copias intermedias'],
      ]),
      Q(
        '¿Cuándo aporta una ventaja real usar `asSequence()` frente a `List` normal?',
        [
          'Cuando tienes varios pasos (`filter`, `map`, `take`) sobre colecciones grandes',
          'Siempre, incluso en listas de 3 elementos',
          'Solo cuando quieres mutar elementos dentro de `map`',
          'Únicamente para convertir un `Set` en `Map`',
        ],
        0,
        'En pipelines largos o con corte temprano (`first`, `take`), `Sequence` evita crear colecciones intermedias y detiene el procesamiento en cuanto obtiene el resultado.',
      ),
      BUG(
        'Este código falla al compilar. ¿Qué línea provoca el error?',
        S`
val tags = listOf("kotlin", "android")
tags.add("compose")
println(tags)
`,
        2,
        '`listOf(...)` crea una `List` de solo lectura que no expone `.add()`. Debes usar `mutableListOf(...)`.',
      ),
    ]),
  ],
};

export default world;
