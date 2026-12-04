import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, O, Q, S, SORT, T, W } from '../../helpers';

const world: World = {
  id: 'profundo', emoji: '🧬', color: '#e6c34a', level: 'Avanzado+',
  title: 'Swift Profundo',
  desc: 'Opaque types, protocolos con tipos asociados, KeyPaths, result builders, copy-on-write, concurrencia estructurada y Swift 6.',
  lessons: [

    L('opaque', 'some vs any: tipos opacos y existenciales', [
      T('<p>Cuando una función devuelve "algo que cumple un protocolo", Swift te ofrece dos opciones con costes muy distintos:</p><ul><li><code>some Protocolo</code> (<b>opaque</b>): el compilador conoce el tipo concreto (uno solo). Rápido, sin cajas, permite genéricos y <i>associated types</i>.</li><li><code>any Protocolo</code> (<b>existencial</b>): puede ser cualquier tipo en tiempo de ejecución. Flexible, pero con indirección (caja) y más restricciones.</li></ul><p>En SwiftUI, <code>var body: some View</code> es opaque: por eso el compilador optimiza tanto.</p>'),
      C(S`
protocol Forma { func area() -> Double }
struct Circulo: Forma { var r: Double; func area() -> Double { .pi * r * r } }
struct Cuadrado: Forma { var l: Double; func area() -> Double { l * l } }

// some: SIEMPRE el mismo tipo concreto
func formaFavorita() -> some Forma { Circulo(r: 2) }

// any: puede variar → colección heterogénea
let formas: [any Forma] = [Circulo(r: 1), Cuadrado(l: 3)]

// ❌ Con 'some' no puedes devolver tipos distintos según una condición
// func f(_ c: Bool) -> some Forma { c ? Circulo(r: 1) : Cuadrado(l: 1) }
`, 'Opaque.swift'),
      CMP('Necesitas una lista con círculos y cuadrados mezclados. ¿Qué tipo de colección es correcta?', S`
let formas: [some Forma] = [Circulo(r: 1), Cuadrado(l: 3)]
`, S`
let formas: [any Forma] = [Circulo(r: 1), Cuadrado(l: 3)]
`, 'b', '`some` fija UN tipo concreto; para mezclar tipos diferentes necesitas un existencial `any`.'),
      Q('¿Por qué `var body: some View` es mejor que `var body: any View` para el rendimiento?', ['Es solo estilo', 'El compilador conoce el tipo concreto y evita cajas y despacho dinámico', 'Porque any no existe en SwiftUI', 'Porque some es más corto'], 1, 'El tipo concreto permite optimizar y diffear la jerarquía estáticamente; `any` añade indirección en tiempo de ejecución.'),
      F('Devuelve un tipo opaco que cumpla `Forma`.', S`
func crear() -> [[some]] Forma { Circulo(r: 1) }
`, ['any', 'var', 'opaque']),
    ], 0),

    L('pat', 'Protocolos con associated types', [
      T('<p>Un protocolo puede declarar tipos "huecos" con <code>associatedtype</code>. Esto lo hace muy potente (ej. <code>Sequence</code>, <code>Collection</code>) pero implica que no puedes usarlo como tipo normal: solo como <b>restricción genérica</b> o con <code>any</code> (con <i>primary associated types</i>).</p>'),
      C(S`
protocol Repositorio<Entidad> {              // primary associated type (Swift 5.7+)
    associatedtype Entidad
    func todos() async throws -> [Entidad]
    func guardar(_ e: Entidad) async throws
}

struct RepoUsuarios: Repositorio {
    func todos() async throws -> [Usuario] { [] }
    func guardar(_ e: Usuario) async throws {}
}

// Genérico con restricción
func cargar<R: Repositorio>(_ r: R) async throws -> [R.Entidad] { try await r.todos() }

// Existencial con tipo asociado fijado
var repo: any Repositorio<Usuario> = RepoUsuarios()
`, 'Repositorio.swift'),
      BUG('Este código no compila en Swift 5.7+/6. ¿Qué línea tiene el problema?', S`
protocol Cache {
    associatedtype Valor
    func leer(_ clave: String) -> Valor?
}
final class Servicio {
    var caches: [Cache] = []
    func limpiar() { caches.removeAll() }
}
`, 6, 'Un protocolo con `associatedtype` no puede usarse como tipo "pelado". Hay que usar `any Cache` (y mejor con tipo primario: `any Cache<Int>`) o un genérico.'),
      Q('¿Qué ventaja da `any Repositorio<Usuario>` frente a `any Repositorio`?', ['Ninguna', 'Fija el tipo asociado, así sabes qué devuelve cada método', 'Es más rápido', 'Evita usar async'], 1, 'Los *primary associated types* permiten restringir el existencial: `any Repositorio<Usuario>` sabe que `todos()` devuelve `[Usuario]`.'),
    ], 0),

    L('keypaths', 'KeyPaths y dynamicMemberLookup', [
      T('<p>Un <b>KeyPath</b> (<code>\\Usuario.nombre</code>) es una <i>referencia a una propiedad</i> como valor. Permite escribir código genérico sobre propiedades: ordenar, agrupar, mapear. <code>@dynamicMemberLookup</code> hace que acceder a miembros inexistentes se resuelva con código (muy usado en <code>@Bindable</code> o wrappers).</p>'),
      C(S`
struct Usuario { let nombre: String; let edad: Int }
let usuarios = [Usuario(nombre: "Ana", edad: 30), Usuario(nombre: "Luis", edad: 25)]

// KeyPath como función (Swift 5.2+)
let nombres = usuarios.map(\.nombre)                  // ["Ana", "Luis"]
let ordenados = usuarios.sorted(by: { $0.edad < $1.edad })

// Helper genérico con KeyPath
extension Sequence {
    func ordenados<T: Comparable>(por k: KeyPath<Element, T>) -> [Element] {
        sorted { $0[keyPath: k] < $1[keyPath: k] }
    }
}
usuarios.ordenados(por: \.edad)

@dynamicMemberLookup
struct Config {
    private var valores: [String: String]
    subscript(dynamicMember k: String) -> String? { valores[k] }
}
`, 'KeyPaths.swift'),
      M('Característica → para qué sirve', [
        ['`KeyPath`', 'Lectura de propiedad como valor'],
        ['`WritableKeyPath`', 'Lectura y escritura sobre un var'],
        ['`ReferenceWritableKeyPath`', 'Escritura sobre clases'],
        ['`@dynamicMemberLookup`', 'Resolver propiedades dinámicamente'],
      ]),
      Q('¿Qué hace `usuarios.map(\\.nombre)`?', ['Falla al compilar', 'Devuelve un array con el nombre de cada usuario', 'Ordena por nombre', 'Filtra usuarios sin nombre'], 1, 'Un KeyPath se puede usar como función `(Usuario) -> String`.'),
    ], 0),

    L('builders', 'Result builders: la magia detrás de SwiftUI', [
      T('<p>Un <code>@resultBuilder</code> transforma una secuencia de expresiones en un único valor. Así, el bloque de <code>VStack { Text("A"); Text("B") }</code> se convierte en una vista compuesta. Puedes crear tus propios DSLs (HTML, consultas, reglas de validación…).</p>'),
      C(S`
@resultBuilder
struct ListaBuilder {
    static func buildBlock(_ partes: String...) -> [String] { partes }
    static func buildOptional(_ p: [String]?) -> [String] { p ?? [] }
    static func buildEither(first: [String]) -> [String] { first }
    static func buildEither(second: [String]) -> [String] { second }
}

func compra(@ListaBuilder _ contenido: () -> [String]) -> [String] { contenido() }

let admin = true
let lista = compra {
    "Pan"
    "Leche"
    if admin { "Café premium" }
}
// ["Pan", "Leche", "Café premium"]
`, 'ListaBuilder.swift'),
      O('Ordena la definición mínima de un result builder.', [
        '@resultBuilder',
        'struct TextoBuilder {',
        '    static func buildBlock(_ p: String...) -> String {',
        '        p.joined(separator: " ")',
        '    }',
        '}',
      ]),
      Q('¿Qué método define cómo se combinan varias expresiones consecutivas?', ['`buildBlock`', '`buildOptional`', '`buildLimitedAvailability`', '`init`'], 0, '`buildBlock` recibe todas las expresiones del cuerpo y devuelve el resultado combinado.'),
    ], 0),

    L('cow', 'Value semantics, Copy-on-Write y rendimiento', [
      T('<p>Los tipos por valor son seguros, pero ¿no son lentos de copiar? Swift usa <b>Copy-on-Write (COW)</b> en las colecciones: asignar es barato (se comparte el buffer) y la copia real ocurre <b>solo al mutar</b> un buffer compartido. Compruébalo:</p>'),
      W('cow'),
      C(S`
final class Buffer { var datos: [Int] = [] }

struct MiColeccion {
    private var buffer = Buffer()

    var datos: [Int] { buffer.datos }

    mutating func agregar(_ n: Int) {
        // ¿Somos los únicos dueños del buffer?
        if !isKnownUniquelyReferenced(&buffer) {
            let nuevo = Buffer(); nuevo.datos = buffer.datos
            buffer = nuevo                       // copia solo cuando hace falta
        }
        buffer.datos.append(n)
    }
}
`, 'COW.swift'),
      Q('¿Cuándo copia realmente Swift el buffer de un Array?', ['Al hacer `var b = a`', 'Al mutar `b` si el buffer es compartido', 'Nunca', 'Siempre que se pasa a una función'], 1, 'Ese es el truco del COW: lecturas y asignaciones son baratas; la copia se difiere hasta la primera escritura sobre un buffer compartido.'),
      CMP('Vas a añadir 100.000 elementos a un array. ¿Qué versión es mejor?', S`
var r: [Int] = []
for i in 0..<100_000 { r = r + [i] }   // crea un array nuevo cada vez
`, S`
var r: [Int] = []
r.reserveCapacity(100_000)
for i in 0..<100_000 { r.append(i) }
`, 'b', '`r + [i]` copia todo el array en cada vuelta (O(n²)); `append` con `reserveCapacity` muta in situ (O(n)).'),
    ], 0),

    L('taskgroup', 'Concurrencia estructurada II: TaskGroup, cancelación y AsyncStream', [
      T('<p>Con <b>concurrencia estructurada</b> las tareas hijas viven dentro del ámbito de su padre: si el padre se cancela, los hijos también (siempre que <b>cooperen</b> comprobando la cancelación). Usa <code>TaskGroup</code> para un número dinámico de tareas y <code>AsyncStream</code> para convertir callbacks en secuencias asíncronas.</p>'),
      W('taskgroup'),
      C(S`
func descargarTodas(_ urls: [URL]) async throws -> [Data] {
    try await withThrowingTaskGroup(of: (Int, Data).self) { group in
        for (i, url) in urls.enumerated() {
            group.addTask { (i, try await descargar(url)) }
        }
        var resultados = [Data?](repeating: nil, count: urls.count)
        for try await (i, d) in group { resultados[i] = d }      // el padre agrega
        return resultados.compactMap { $0 }
    }
}

// Puente callback → async sequence
func ubicaciones() -> AsyncStream<CLLocation> {
    AsyncStream { cont in
        gestor.onUpdate = { cont.yield($0) }
        cont.onTermination = { _ in gestor.stop() }
    }
}
for await loc in ubicaciones() { print(loc) }
`, 'TaskGroup.swift'),
      BUG('Este código tiene una carrera de datos. ¿Qué línea es la culpable?', S`
func cargarTodo(_ ids: [Int]) async throws -> [Item] {
    var items: [Item] = []
    try await withThrowingTaskGroup(of: Void.self) { group in
        for id in ids {
            group.addTask { items.append(try await cargar(id)) }
        }
        try await group.waitForAll()
    }
    return items
}
`, 5, 'Varias tareas concurrentes mutan la misma variable `items`. Cada tarea debe **devolver** su resultado y el padre (único) debe agregarlos con `for try await`.'),
      Q('Cancelas un `Task` pero sigue ejecutando trabajo pesado. ¿Qué falta?', ['Usar `DispatchQueue`', 'Comprobar la cancelación (`Task.checkCancellation()` / `Task.isCancelled`)', 'Hacer la tarea `@MainActor`', 'Nada, es un bug del SDK'], 1, 'La cancelación en Swift es **cooperativa**: solo marca el flag; el código debe comprobarlo o esperar con APIs que lo hagan.'),
    ], 0),

    L('swift6', 'Swift 6: concurrencia estricta y Sendable', [
      T('<p>Swift 6 convierte los <b>data races en errores de compilación</b>. La pieza clave es <code>Sendable</code>: un tipo es <i>Sendable</i> si es seguro compartirlo entre hilos. Los <code>struct</code> inmutables, los <code>enum</code>, los <code>actor</code> y las clases <code>final</code> con estado inmutable lo son; una clase con <code>var</code> no.</p>'),
      C(S`
struct Config: Sendable { let url: URL }              // ✅ valores inmutables

final class Ajustes: @unchecked Sendable {            // ⚠️ prometes tú que es seguro
    private let lock = NSLock()
    private var valor = 0
    func inc() { lock.lock(); valor += 1; lock.unlock() }
}

actor Contador { var n = 0; func inc() { n += 1 } }   // ✅ aislado

func lanzar(_ trabajo: @Sendable @escaping () -> Void) {
    Task { trabajo() }
}

// Swift 6: typed throws
func parsear(_ s: String) throws(ErrorParseo) -> Int { /* ... */ 0 }
`, 'Swift6.swift'),
      SORT('¿Es seguro pasar estos tipos entre hilos (Sendable) o no?', ['Sendable ✅', 'No Sendable ⚠️'], [
        ['`struct Punto { let x: Int }`', 0],
        ['`actor Banco { var saldo = 0 }`', 0],
        ['`enum Estado { case a, b }`', 0],
        ['`class Cache { var datos: [String] = [] }`', 1],
        ['`final class Opciones { let url: URL }`', 0],
        ['Closure normal que captura una `var`', 1],
      ]),
      Q('¿Qué significa `@unchecked Sendable`?', ['Que el compilador verifica todo automáticamente', 'Que TÚ garantizas la seguridad entre hilos (p. ej. con locks); el compilador no lo comprueba', 'Que el tipo es un actor', 'Que el tipo no se puede usar en Tasks'], 1, 'Es una promesa manual: úsala solo cuando protejas el estado con locks u otro mecanismo.'),
    ], 0),
  ],
};

export default world;
