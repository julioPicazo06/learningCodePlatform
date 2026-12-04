import type { World } from '../../../types';
import { C, F, L, M, O, Q, S, T, TIP, W, WARN } from '../../helpers';

const world: World = {
  id: 'fundamentos', emoji: '🏝️', color: '#3ddc97', level: 'Básico',
  title: 'Isla Fundamentos',
  desc: 'Variables, tipos, opcionales, control de flujo, funciones, closures y colecciones.',
  lessons: [

    L('vars', 'Variables y constantes: let vs var', [
      T('<p>En Swift guardas valores con dos palabras clave:</p><ul><li><code>let</code> → <b>constante</b>: se asigna una vez y no cambia.</li><li><code>var</code> → <b>variable</b>: puede cambiar después.</li></ul><p>Regla de oro: <b>usa <code>let</code> siempre</b> y cambia a <code>var</code> solo si el compilador te lo pide. Código más seguro y fácil de razonar.</p>'),
      C(S`
let nombre = "Swifty"       // constante (tipo inferido: String)
var vidas = 3               // variable (tipo inferido: Int)
vidas -= 1                  // ✅ permitido
// nombre = "Otro"          // ❌ error de compilación
let puntos: Int = 100       // tipo explícito (opcional)
`, 'Basics.swift'),
      TIP('Swift tiene <b>inferencia de tipos</b>: no necesitas escribir `Int` o `String` casi nunca; el compilador lo deduce.'),
      F('Declara una constante y una variable.', S`
[[let]] planeta = "Tierra"
[[var]] temperatura = 15
temperatura = 20
`, ['const', 'val', 'mut']),
      Q('¿Qué pasa al compilar este código?', ['Compila y `x` vale 6', 'Error: no se puede asignar a una constante', 'Compila, `x` sigue valiendo 5', 'Crash en tiempo de ejecución'], 1, 'Las constantes declaradas con `let` son inmutables. El compilador te avisa ANTES de ejecutar.', S`
let x = 5
x = 6
`),
    ], 0),

    L('tipos', 'Tipos básicos y Strings', [
      T('<p>Los tipos básicos son <code>Int</code>, <code>Double</code>, <code>Bool</code>, <code>String</code> y <code>Character</code>. Swift es <b>fuertemente tipado</b>: nunca convierte entre tipos de forma implícita, tú lo haces explícito.</p>'),
      C(S`
let edad: Int = 30
let altura: Double = 1.75
let activo: Bool = true
let letra: Character = "S"

let nombre = "Ana"
print("Hola, \(nombre). Tienes \(edad) años.")   // interpolación

let total = Double(edad) + altura               // conversión explícita
let multi = """
  Esto es un string
  de varias líneas
  """
`, 'Tipos.swift'),
      Q('¿Qué imprime este código?', ['3.5', '3', '4', 'No compila'], 1, 'Con dos `Int`, la división es entera: 7 / 2 = 3. Para decimales necesitas `Double`.', S`
let a = 7
let b = 2
print(a / b)
`),
      Q('¿Cuál de estas líneas NO compila?', ['let t = 5 + 2.5', 'let i = 5; let d = 2.5; let r = i + d', 'let r = Double(5) + 2.5', 'let s = "a" + "b"'], 1, 'Una vez que `i` es `Int` y `d` es `Double`, Swift no los mezcla. Los literales (5 + 2.5) sí se adaptan.'),
      F('Usa interpolación de strings.', S`
let nombre = "Ana"
print("Hola, [[\(nombre)]]!")
`, ['$nombre', '{nombre}', '#nombre']),
    ], 0),

    L('opcionales', 'Opcionales: la caja que puede estar vacía', [
      T('<p>Un <b>opcional</b> (<code>Int?</code>) es una caja que puede contener un valor <b>o nada</b> (<code>nil</code>). Es la forma en que Swift evita el famoso "null pointer".</p><p>Juega con la caja y mira cómo se comporta cada técnica de <i>unwrapping</i>:</p>'),
      W('optional'),
      C(S`
var apodo: String? = nil

// 1) if let: usa el valor solo si existe
if let a = apodo { print("Apodo: \(a)") } else { print("Sin apodo") }

// 2) guard let: salida temprana
func saludar(_ n: String?) {
    guard let n = n else { return }
    print("Hola \(n)")
}

// 3) ?? valor por defecto
let visible = apodo ?? "Anónimo"

// 4) Optional chaining
let largo = apodo?.count          // Int?

// 5) ! (force unwrap) → CRASH si es nil. Evítalo.
`, 'Opcionales.swift'),
      WARN('El operador `!` es una bomba de tiempo. Úsalo solo cuando sea imposible que sea `nil` (y aun así, prefiere `guard let`).'),
      Q('¿Qué valor tiene `visible`?', ['nil', '"Anónimo"', 'Error de compilación', 'Optional("Anónimo")'], 1, 'El operador `??` desenvuelve y entrega el valor por defecto cuando es `nil`. El resultado ya NO es opcional.', S`
let apodo: String? = nil
let visible = apodo ?? "Anónimo"
`),
      F('Desenvuelve de forma segura con salida temprana.', S`
func mostrar(edad: Int?) {
    [[guard]] let edad = edad [[else]] { return }
    print(edad)
}
`, ['if', 'unless', 'when']),
    ], 0),

    L('flujo', 'Control de flujo: if, switch, for, while', [
      T('<p>Swift tiene <code>if</code>, <code>switch</code>, <code>for-in</code>, <code>while</code> y <code>repeat-while</code>. Destacan dos cosas: <b>no necesitas paréntesis</b> en las condiciones y el <code>switch</code> es <b>exhaustivo</b> y muy potente (rangos, tuplas, patrones).</p>'),
      C(S`
let nota = 85

if nota >= 90 { print("Excelente") }
else if nota >= 60 { print("Aprobado") }
else { print("Reprobado") }

switch nota {
case 90...100: print("A")
case 80..<90:  print("B")
default:       print("otra")      // obligatorio si no cubres todo
}

for i in 1...3 { print(i) }              // 1 2 3
for (indice, fruta) in ["🍎", "🍌"].enumerated() { print(indice, fruta) }

var n = 0
while n < 3 { n += 1 }
`, 'Flujo.swift'),
      O('Ordena las líneas para formar la función completa.', [
        'func clasificar(edad: Int) -> String {',
        '    switch edad {',
        '    case 0..<13: return "niño"',
        '    case 13..<18: return "adolescente"',
        '    default: return "adulto"',
        '    }',
        '}',
      ]),
      Q('¿Por qué este switch NO compila?', ['Falta el `break` en cada case', 'No es exhaustivo: falta `default`', 'No se pueden usar rangos', 'Las cadenas no se pueden usar en switch'], 1, 'En Swift un `switch` debe cubrir todos los casos posibles. Con un `Int` hace falta `default`. (Y no existe el "fall-through" accidental: no necesitas `break`.)', S`
let x = 7
switch x {
case 1...5: print("bajo")
case 6...10: print("medio")
}
`),
    ], 0),

    L('funciones', 'Funciones y closures', [
      T('<p>Las funciones usan <code>func</code>, tienen <b>etiquetas de argumento</b> (se leen como una frase) y pueden tener valores por defecto. Los <b>closures</b> son funciones anónimas que puedes guardar y pasar como valores.</p>'),
      C(S`
func saludar(a persona: String, con saludo: String = "Hola") -> String {
    "\(saludo), \(persona)!"          // return implícito si es una sola expresión
}
saludar(a: "Ana")                     // "Hola, Ana!"
saludar(a: "Luis", con: "Qué tal")

// Closure guardado en una constante
let doble = { (n: Int) -> Int in n * 2 }
doble(4)                              // 8

// Closure final (trailing closure) + atajos
let numeros = [1, 2, 3, 4, 5, 6]
let pares = numeros.filter { $0 % 2 == 0 }    // [2, 4, 6]
`, 'Funciones.swift'),
      Q('¿Qué imprime?', ['4', '8', '"doble"', 'No compila'], 1, 'El closure multiplica por 2 el argumento recibido: 4 * 2 = 8.', S`
let doble = { (n: Int) in n * 2 }
print(doble(4))
`),
      F('Filtra los números pares con un trailing closure.', S`
let pares = [1, 2, 3, 4].[[filter]] { $0 % 2 == 0 }
`, ['map', 'reduce', 'sort']),
      TIP('Un closure que se ejecuta después (escapa de la función) se marca `@escaping`. Y si captura `self` en una clase… ¡cuidado con los ciclos de retención! Lo veremos en ARC.'),
    ], 0),

    L('colecciones', 'Colecciones: Array, Dictionary, Set', [
      T('<ul><li><code>Array</code> → lista <b>ordenada</b>.</li><li><code>Dictionary</code> → pares <b>clave: valor</b>.</li><li><code>Set</code> → elementos <b>únicos</b>, sin orden.</li></ul><p>Y la joya: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>compactMap</code>, <code>sorted</code>… programación funcional sin esfuerzo.</p>'),
      C(S`
var frutas = ["🍎", "🍌", "🍇"]
frutas.append("🍓")
let primera = frutas[0]

var edades = ["Ana": 30, "Luis": 25]
edades["Eva"] = 22
let ana = edades["Ana"]               // Int? (puede no existir)

let unicos: Set = [1, 2, 2, 3]        // {1, 2, 3}

let cuadrados = [1, 2, 3].map { $0 * $0 }              // [1, 4, 9]
let suma = [1, 2, 3].reduce(0, +)                      // 6
let validos = ["1", "x", "3"].compactMap { Int($0) }   // [1, 3]
`, 'Colecciones.swift'),
      M('Relaciona cada función con lo que hace.', [
        ['`map`', 'Transforma cada elemento'],
        ['`filter`', 'Se queda con los que cumplen una condición'],
        ['`reduce`', 'Combina todo en un solo valor'],
        ['`compactMap`', 'Transforma y descarta los nil'],
        ['`sorted`', 'Devuelve una copia ordenada'],
      ]),
      Q('¿Qué devuelve `edades["Zoe"]` si "Zoe" no existe?', ['Crash', '0', '`nil`', 'Un string vacío'], 2, 'Acceder a un Dictionary devuelve un opcional: `nil` si la clave no existe. Por eso se combina con `if let` o `??`.'),
    ], 0),
  ],
};

export default world;
