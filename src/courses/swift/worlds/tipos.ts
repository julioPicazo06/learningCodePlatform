import type { World } from '../../../types';
import { C, F, L, M, O, Q, S, T, TIP, W } from '../../helpers';

const world: World = {
  id: 'tipos', emoji: '🏔️', color: '#4aa8ff', level: 'Intermedio',
  title: 'Valle de los Tipos',
  desc: 'Structs vs clases, enums con superpoderes, protocolos, extensiones, genéricos y manejo de errores.',
  lessons: [

    L('structclass', 'Struct vs Class: valor o referencia', [
      T('<p>Esta es <b>la</b> decisión de diseño más importante en Swift:</p><ul><li><code>struct</code> → <b>tipo por valor</b>: al asignar o pasar se hace una <b>copia independiente</b>.</li><li><code>class</code> → <b>tipo por referencia</b>: varias variables apuntan al <b>mismo objeto</b>. Soporta herencia y <code>deinit</code>.</li></ul><p>Experimenta tú mismo:</p>'),
      W('copy'),
      C(S`
struct Punto { var x: Int; var y: Int }
final class Jugador {
    var nombre: String
    init(nombre: String) { self.nombre = nombre }
}

var p1 = Punto(x: 1, y: 2)
var p2 = p1          // copia
p2.x = 99            // p1.x sigue siendo 1

let j1 = Jugador(nombre: "Ana")
let j2 = j1          // misma referencia
j2.nombre = "Luis"   // j1.nombre también es "Luis"
`, 'ValorVsReferencia.swift'),
      TIP('Apple recomienda: <b>empieza con <code>struct</code></b>. Usa <code>class</code> cuando necesites identidad compartida, herencia, interoperar con Objective-C/UIKit o tener <code>deinit</code>.'),
      Q('¿Cuál es la mejor opción para modelar un `Usuario` (id, nombre, email) que viene de una API?', ['`class`, porque es más potente', '`struct`, es un dato simple por valor', '`enum`', 'Un `Dictionary`'], 1, 'Son datos sin identidad compartida: un `struct` (idealmente `Codable` y `Equatable`) es lo más seguro, rápido y testeable.'),
    ], 0),

    L('enums', 'Enums con valores asociados', [
      T('<p>Los enums de Swift no son simples listas de constantes: cada caso puede <b>cargar datos</b> (valores asociados) y tener métodos. Son perfectos para modelar <b>estados</b>.</p>'),
      C(S`
enum EstadoCarga {
    case inactivo
    case cargando
    case exito(datos: [String])
    case fallo(mensaje: String)
}

let estado: EstadoCarga = .exito(datos: ["A", "B"])

switch estado {
case .inactivo:            print("Nada que hacer")
case .cargando:            print("⏳")
case .exito(let datos):    print("Recibí \(datos.count) items")
case .fallo(let mensaje):  print("Error: \(mensaje)")
}

enum Direccion: String, CaseIterable {
    case norte, sur, este, oeste       // rawValue = el nombre
}
Direccion.allCases.count               // 4
`, 'Enums.swift'),
      TIP('Modelar el estado de una pantalla con un enum (`cargando / exito / fallo`) elimina combinaciones imposibles como "cargando Y con error".'),
      Q('¿Qué imprime?', ['"Vacío"', '"2 elementos"', 'No compila', '"nil"'], 1, 'Se extrae el valor asociado del caso `.lleno` y se usa en la interpolación.', S`
enum Caja { case vacia, llena(Int) }
let c: Caja = .llena(2)
switch c {
case .vacia: print("Vacío")
case .llena(let n): print("\(n) elementos")
}
`),
      F('Completa el switch para extraer el valor asociado.', S`
enum Resultado { case ok(Int), error(String) }
let r: Resultado = .ok(5)
switch r {
case .ok([[let]] n): print(n)
case .error(let m): print(m)
}
`, ['var', 'val', 'in']),
    ], 0),

    L('protocolos', 'Protocolos y extensiones', [
      T('<p>Un <b>protocolo</b> define un <i>contrato</i> (propiedades y métodos) sin implementarlo. Cualquier struct, class o enum puede adoptarlo. Con <b>extensiones</b> añades funcionalidad a tipos existentes (¡incluso a <code>Int</code> o <code>String</code>!) y das <b>implementaciones por defecto</b>.</p><p>Esto es <b>programación orientada a protocolos</b>, el corazón de Swift y de la inyección de dependencias.</p>'),
      C(S`
protocol Volador {
    var altitud: Double { get }
    func despegar()
}

extension Volador {
    func despegar() { print("Despegando a \(altitud) m") }   // implementación por defecto
}

struct Pajaro: Volador { var altitud = 10.0 }
Pajaro().despegar()

extension String {
    var esEmail: Bool { contains("@") && contains(".") }
}
"a@b.com".esEmail     // true
`, 'Protocolos.swift'),
      M('Protocolos comunes de la librería estándar:', [
        ['`Equatable`', 'Permite comparar con =='],
        ['`Hashable`', 'Permite usar el valor en Set o como clave de Dictionary'],
        ['`Codable`', 'Convertir a/desde JSON y otros formatos'],
        ['`Identifiable`', 'Aporta un `id` único (listas de SwiftUI)'],
        ['`Comparable`', 'Permite ordenar con < y >'],
      ]),
      Q('¿Para qué sirve programar contra un protocolo en vez de un tipo concreto?', ['Para que el código compile más rápido', 'Para poder sustituir implementaciones (mocks en tests, otra API…)', 'Para evitar usar structs', 'Es solo una convención de estilo'], 1, 'Dependiendo de la abstracción (protocolo) y no del tipo concreto, puedes inyectar un servicio real o falso. ¡Base de la arquitectura limpia!'),
    ], 0),

    L('genericos', 'Genéricos: código que sirve para cualquier tipo', [
      T('<p>Los <b>genéricos</b> permiten escribir funciones y tipos reutilizables sin perder seguridad de tipos. <code>Array&lt;Int&gt;</code>, <code>Optional&lt;String&gt;</code>, <code>Result&lt;Success, Failure&gt;</code> son genéricos.</p>'),
      C(S`
func intercambiar<T>(_ a: inout T, _ b: inout T) {
    let tmp = a; a = b; b = tmp
}

struct Pila<Elemento> {
    private var items: [Elemento] = []
    mutating func push(_ e: Elemento) { items.append(e) }
    mutating func pop() -> Elemento? { items.popLast() }
}

var p = Pila<Int>()
p.push(1); p.push(2)
p.pop()                    // Optional(2)

// Restricciones con where / protocolos
func mayor<T: Comparable>(_ a: T, _ b: T) -> T { a > b ? a : b }
`, 'Genericos.swift'),
      F('Declara una función genérica que reciba y devuelva el mismo tipo.', S`
func repetir[[<T>]](_ x: T) -> T { x }
`, ['(T)', '[T]', '<Any>']),
      Q('¿Qué hace `T: Comparable` en `func mayor<T: Comparable>`?', ['Obliga a que T sea un Int', 'Restringe T a tipos que se puedan comparar con < y >', 'Hace que T sea opcional', 'Convierte T en clase'], 1, 'Es una restricción de tipo: solo se aceptan tipos que cumplan `Comparable`.'),
    ], 0),

    L('errores', 'Manejo de errores: throws, try, catch, Result', [
      T('<p>En Swift los errores son <b>valores</b> que adoptan el protocolo <code>Error</code> (casi siempre un <code>enum</code>). Una función que puede fallar se marca con <code>throws</code> y se llama con <code>try</code>.</p>'),
      C(S`
enum ErrorLogin: Error {
    case passwordCorta
    case usuarioNoExiste(String)
}

func login(user: String, pass: String) throws -> String {
    guard pass.count >= 6 else { throw ErrorLogin.passwordCorta }
    return "token-\(user)"
}

do {
    let token = try login(user: "ana", pass: "123")
    print(token)
} catch ErrorLogin.passwordCorta {
    print("Contraseña muy corta")
} catch {
    print("Otro error: \(error)")
}

let t1 = try? login(user: "a", pass: "123456")   // String? (nil si falla)
let r  = Result { try login(user: "a", pass: "1") } // Result<String, Error>
`, 'Errores.swift'),
      O('Ordena el bloque do-catch.', [
        'do {',
        '    let datos = try cargar()',
        '    print(datos)',
        '} catch {',
        '    print("Falló: \\(error)")',
        '}',
      ]),
      Q('¿Qué tipo tiene `try? cargar()` si `cargar()` devuelve `String`?', ['`String`', '`String?`', '`Result<String, Error>`', '`Void`'], 1, '`try?` convierte el error en `nil`: el resultado es un opcional.'),
    ], 0),
  ],
};

export default world;
