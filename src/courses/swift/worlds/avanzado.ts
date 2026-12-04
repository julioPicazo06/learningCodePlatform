import type { World } from '../../../types';
import { C, F, L, M, Q, S, T, W, WARN } from '../../helpers';

const world: World = {
  id: 'avanzado', emoji: '🌲', color: '#a37bff', level: 'Avanzado',
  title: 'Bosque Avanzado',
  desc: 'ARC y memoria, Codable, async/await, actors, Combine, property wrappers y macros.',
  lessons: [

    L('arc', 'ARC: cómo Swift administra la memoria', [
      T('<p>Swift usa <b>ARC</b> (Automatic Reference Counting): cada objeto de una <code>class</code> lleva un contador de <b>referencias fuertes</b>. Cuando llega a <b>0</b>, el objeto se libera y se llama a <code>deinit</code>. Las referencias <code>weak</code> y <code>unowned</code> <b>no suman</b> al contador.</p>'),
      W('arc'),
      C(S`
class Perfil {
    var nombre: String
    var dueno: Usuario?                  // fuerte
    init(nombre: String) { self.nombre = nombre }
    deinit { print("Perfil liberado") }
}
class Usuario {
    var perfil: Perfil?                  // fuerte
    weak var delegado: Delegado?         // ✅ weak rompe ciclos
}

// Ciclo con closures: captura [weak self]
class VM {
    var onCambio: (() -> Void)?
    func configurar() {
        onCambio = { [weak self] in
            guard let self else { return }
            self.refrescar()
        }
    }
    func refrescar() {}
}
`, 'ARC.swift'),
      WARN('Un <b>ciclo de retención</b> (A → B → A, ambos strong) nunca llega a 0 y provoca una fuga de memoria. Se arregla haciendo una de las referencias `weak` o `unowned`.'),
      Q('¿Cuál es la regla para capturar `self` en un closure que guarda un objeto?', ['Siempre `[strong self]`', 'Usar `[weak self]` para evitar ciclos de retención', 'Nunca capturar self', 'Usar `static`'], 1, 'Si el objeto guarda el closure y el closure captura al objeto, hay ciclo. `[weak self]` lo rompe.'),
      F('Rompe el ciclo con la palabra clave correcta.', S`
class Hijo {
    [[weak]] var padre: Padre?
}
`, ['strong', 'lazy', 'static']),
    ], 0),

    L('codable', 'Codable: JSON sin dolor', [
      T('<p><code>Codable</code> (= <code>Encodable</code> + <code>Decodable</code>) convierte tus tipos en JSON y viceversa casi sin código. Si los nombres de las claves difieren, usa <code>CodingKeys</code>.</p>'),
      C(S`
struct Usuario: Codable, Identifiable {
    let id: Int
    let nombre: String
    let correo: String
    let fechaAlta: Date

    enum CodingKeys: String, CodingKey {
        case id, nombre
        case correo = "email"            // el JSON usa "email"
        case fechaAlta = "created_at"
    }
}

let decoder = JSONDecoder()
decoder.dateDecodingStrategy = .iso8601
let usuario = try decoder.decode(Usuario.self, from: data)

let json = try JSONEncoder().encode(usuario)
`, 'Usuario.swift'),
      Q('El JSON trae `"first_name"` pero tu propiedad se llama `nombre`. ¿Qué usas?', ['`@JSONKey`', '`CodingKeys` con un rawValue', 'Renombrar la propiedad a `first_name` sí o sí', 'No es posible'], 1, '`CodingKeys` mapea el nombre de la propiedad con la clave del JSON.'),
      F('Haz que el struct se pueda decodificar desde JSON.', S`
struct Producto: [[Codable]] {
    let nombre: String
    let precio: Double
}
`, ['Decoding', 'JSON', 'Serializable']),
    ], 0),

    L('async', 'Concurrencia moderna: async/await', [
      T('<p><code>async/await</code> permite escribir código asíncrono que se lee como secuencial, sin pirámides de callbacks. Con <code>async let</code> o <code>TaskGroup</code> ejecutas tareas <b>en paralelo</b>. Compara los dos modos:</p>'),
      W('async'),
      C(S`
func cargarPerfil() async throws -> Perfil { try await api.perfil() }

// Secuencial: espera una y luego la otra
let perfil = try await cargarPerfil()
let fotos  = try await cargarFotos()

// Paralelo: ambas arrancan a la vez
async let p = cargarPerfil()
async let f = cargarFotos()
let (perfil2, fotos2) = try await (p, f)

// Desde código síncrono (por ejemplo, un botón)
Task {
    do { try await recargar() }
    catch { print(error) }
}
`, 'Async.swift'),
      Q('¿Cuándo usar `async let`?', ['Cuando una tarea depende del resultado de la anterior', 'Cuando hay tareas independientes que pueden correr en paralelo', 'Para evitar usar `await`', 'Solo en tests'], 1, '`async let` lanza trabajo hijo concurrente; todo se espera con un único `await`.'),
      F('Llama a la función asíncrona.', S`
func traer() async -> Int { 42 }
let n = [[await]] traer()
`, ['async', 'try', 'defer']),
    ], 0),

    L('actors', 'Actors y MainActor: adiós data races', [
      T('<p>Un <code>actor</code> es como una clase cuyo estado mutable está <b>protegido</b>: solo un hilo a la vez puede tocarlo. El compilador te obliga a usar <code>await</code> para acceder desde fuera. <code>@MainActor</code> garantiza ejecución en el hilo principal (ideal para UI).</p>'),
      C(S`
actor Banco {
    private var saldo = 0
    func depositar(_ n: Int) { saldo += n }
    func consultar() -> Int { saldo }
}

let banco = Banco()
await banco.depositar(100)          // acceso aislado → await
print(await banco.consultar())

@MainActor
final class PantallaVM: ObservableObject {
    @Published var titulo = ""
    func actualizar() async {
        let nuevo = await servicio.titulo()    // trabajo en segundo plano
        titulo = nuevo                          // ya estamos en el hilo principal
    }
}
`, 'Actors.swift'),
      Q('¿Para qué sirve `@MainActor`?', ['Para acelerar un cálculo', 'Para asegurar que el código corra en el hilo principal', 'Para crear un hilo nuevo', 'Para cachear datos'], 1, 'Toda actualización de la UI debe hacerse en el main thread; `@MainActor` lo garantiza en compilación.'),
      M('Concepto de concurrencia → idea', [
        ['`Task`', 'Unidad de trabajo asíncrono'],
        ['`actor`', 'Estado mutable aislado y seguro'],
        ['`Sendable`', 'Tipo seguro para cruzar hilos'],
        ['`TaskGroup`', 'Muchas tareas hijas en paralelo'],
      ]),
    ], 0),

    L('combine', 'Combine y programación reactiva', [
      T('<p><b>Combine</b> es el framework reactivo de Apple: un <b>Publisher</b> emite valores en el tiempo y un <b>Subscriber</b> (<code>sink</code>, <code>assign</code>) reacciona. Con operadores transformas el flujo. Hoy conviven con <code>AsyncSequence</code>.</p>'),
      C(S`
import Combine

final class BuscadorVM: ObservableObject {
    @Published var texto = ""
    @Published private(set) var resultados: [String] = []
    private var bag = Set<AnyCancellable>()

    init() {
        $texto
            .debounce(for: .milliseconds(300), scheduler: DispatchQueue.main)
            .removeDuplicates()
            .filter { $0.count >= 3 }
            .sink { [weak self] q in self?.buscar(q) }
            .store(in: &bag)
    }
    func buscar(_ q: String) { /* ... */ }
}
`, 'BuscadorVM.swift'),
      M('Operador → efecto', [
        ['`debounce`', 'Espera una pausa antes de emitir'],
        ['`removeDuplicates`', 'Ignora valores repetidos consecutivos'],
        ['`map`', 'Transforma cada valor emitido'],
        ['`sink`', 'Se suscribe y recibe los valores'],
      ]),
      Q('¿Por qué se guarda el `AnyCancellable` (`store(in:)`)?', ['Es obligatorio para compilar', 'Si se libera, la suscripción se cancela', 'Para acelerar el publisher', 'Para evitar usar weak'], 1, 'Cuando el `AnyCancellable` se destruye, la suscripción termina. Guardarlo mantiene viva la escucha.'),
    ], 0),

    L('wrappers', 'Property wrappers y macros', [
      T('<p>Un <b>property wrapper</b> encapsula la lógica de lectura/escritura de una propiedad y la reutiliza con <code>@Nombre</code>. Es la magia detrás de <code>@State</code>, <code>@Published</code> o <code>@AppStorage</code>. Las <b>macros</b> (Swift 5.9+) generan código en compilación, como <code>@Observable</code> o <code>#Preview</code>.</p>'),
      C(S`
@propertyWrapper
struct Limitado {
    private var valor = 0
    let rango: ClosedRange<Int>
    var wrappedValue: Int {
        get { valor }
        set { valor = min(max(newValue, rango.lowerBound), rango.upperBound) }
    }
    init(wrappedValue: Int, _ rango: ClosedRange<Int>) {
        self.rango = rango
        self.valor = min(max(wrappedValue, rango.lowerBound), rango.upperBound)
    }
}

struct Personaje {
    @Limitado(0...100) var vida = 100
}
var p = Personaje()
p.vida = 500          // se queda en 100
p.vida = -20          // se queda en 0
`, 'Limitado.swift'),
      Q('¿Qué valor tiene `p.vida` tras `p.vida = 500`?', ['500', '100', '0', 'Crash'], 1, 'El setter del wrapper "recorta" al rango 0...100.'),
      M('Wrapper → para qué sirve', [
        ['`@State`', 'Estado local de una vista SwiftUI'],
        ['`@Published`', 'Notifica cambios en un ObservableObject'],
        ['`@AppStorage`', 'Lee/escribe en UserDefaults'],
        ['`@Environment`', 'Lee valores del entorno (tema, dismiss…)'],
      ]),
    ], 0),
  ],
};

export default world;
