import type { World } from '../../../types';
import { C, F, L, M, O, Q, S, T, W } from '../../helpers';

const world: World = {
  id: 'ui', emoji: '🏙️', color: '#ff7ab2', level: 'Intermedio-Avanzado',
  title: 'Ciudad UI',
  desc: 'SwiftUI declarativo, manejo de estado, UIKit clásico, navegación y persistencia de datos.',
  lessons: [

    L('swiftui', 'SwiftUI: vistas y modificadores', [
      T('<p>En <b>SwiftUI</b> describes <i>qué</i> quieres ver, no <i>cómo</i> dibujarlo. Una vista es un <code>struct</code> con una propiedad <code>body</code>. Los <b>modificadores</b> (<code>.padding()</code>, <code>.font()</code>…) devuelven una vista nueva y <b>el orden importa</b>.</p>'),
      C(S`
import SwiftUI

struct TarjetaView: View {
    let titulo: String

    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: "bird.fill")
                .font(.largeTitle)
                .foregroundStyle(.orange)
            Text(titulo)
                .font(.headline)
            Button("Tócame") { print("hola") }
                .buttonStyle(.borderedProminent)
        }
        .padding()
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20))
    }
}

#Preview { TarjetaView(titulo: "SwiftUI") }
`, 'TarjetaView.swift'),
      Q('¿Qué diferencia hay entre `.padding().background(.red)` y `.background(.red).padding()`?', ['Ninguna', 'En el primero el fondo cubre también el padding; en el segundo, no', 'El segundo no compila', 'El primero no muestra el color'], 1, 'Cada modificador envuelve a la vista anterior. `padding` primero → el fondo se aplica a la vista ya con margen.'),
      F('Completa el contenedor vertical.', S`
struct Vista: View {
    var body: some View {
        [[VStack]] {
            Text("Hola")
            Text("Mundo")
        }
    }
}
`, ['HStack', 'ZStack', 'List']),
    ], 0),

    L('estado', 'Estado en SwiftUI: la UI es función del estado', [
      T('<p>En SwiftUI <b>la UI es una función del estado</b>: cuando el estado cambia, SwiftUI vuelve a evaluar el <code>body</code>. Prueba qué pasa con una variable normal vs <code>@State</code>:</p>'),
      W('swiftuiState'),
      C(S`
struct ContadorView: View {
    @State private var cuenta = 0                 // estado local (struct/valor)
    var body: some View {
        VStack {
            Text("Cuenta: \(cuenta)")
            Button("+1") { cuenta += 1 }
            Hijo(valor: $cuenta)                  // $ = Binding (conexión bidireccional)
        }
    }
}
struct Hijo: View {
    @Binding var valor: Int
    var body: some View { Button("Reset") { valor = 0 } }
}

// iOS 17+: modelo observable compartido
@Observable final class Carrito { var items: [String] = [] }
struct Tienda: View {
    @State private var carrito = Carrito()        // dueño
    var body: some View { Text("\(carrito.items.count)") }
}
`, 'Estado.swift'),
      M('Wrapper → cuándo usarlo', [
        ['`@State`', 'Estado simple propiedad de ESTA vista'],
        ['`@Binding`', 'Leer/escribir un estado que pertenece al padre'],
        ['`@Observable`', 'Modelo de referencia que notifica solo lo que la vista lee (iOS 17+)'],
        ['`@Environment`', 'Dato compartido en un árbol de vistas'],
      ]),
      Q('¿Qué hace el `$` en `$cuenta`?', ['Convierte a String', 'Crea un `Binding` (acceso de lectura/escritura al estado)', 'Marca la variable como privada', 'Es interpolación'], 1, '`$cuenta` es el *projected value* de `@State`: un `Binding<Int>`.'),
    ], 0),

    L('uikit', 'UIKit esencial: el ciclo de vida del ViewController', [
      T('<p><b>UIKit</b> sigue siendo la base de millones de apps y de arquitecturas como MVC o VIPER. Un <code>UIViewController</code> maneja una pantalla y tiene un <b>ciclo de vida</b> que debes conocer.</p>'),
      O('Ordena el ciclo de vida de un UIViewController, desde que se crea hasta que desaparece.', [
        'init',
        'loadView()',
        'viewDidLoad()',
        'viewWillAppear(_:)',
        'viewDidAppear(_:)',
        'viewWillDisappear(_:)',
        'viewDidDisappear(_:)',
      ]),
      C(S`
final class PerfilViewController: UIViewController {
    private let titulo = UILabel()

    override func viewDidLoad() {
        super.viewDidLoad()                 // 1 sola vez: configura la UI
        view.backgroundColor = .systemBackground
        titulo.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(titulo)
        NSLayoutConstraint.activate([
            titulo.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            titulo.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }
    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)      // cada vez que aparece: refresca datos
    }
}
`, 'PerfilViewController.swift'),
      Q('¿Dónde conviene crear y configurar las subvistas una sola vez?', ['`viewDidAppear`', '`viewDidLoad`', '`deinit`', '`viewWillDisappear`'], 1, '`viewDidLoad` se llama una vez, cuando la vista está cargada en memoria.'),
    ], 0),

    L('navegacion', 'Listas y navegación', [
      T('<p>Con <code>List</code> muestras colecciones (como un <code>UITableView</code>), y con <code>NavigationStack</code> + <code>NavigationLink</code> navegas entre pantallas. Los elementos deben ser <code>Identifiable</code>.</p>'),
      C(S`
struct Pais: Identifiable, Hashable {
    let id = UUID()
    let nombre: String
}

struct ListaView: View {
    let paises = [Pais(nombre: "México"), Pais(nombre: "España")]
    var body: some View {
        NavigationStack {
            List(paises) { pais in
                NavigationLink(value: pais) { Text(pais.nombre) }
            }
            .navigationTitle("Países")
            .navigationDestination(for: Pais.self) { pais in
                Text("Detalle de \(pais.nombre)")
            }
        }
    }
}
`, 'ListaView.swift'),
      F('Completa la navegación.', S`
[[NavigationStack]] {
    List(paises) { p in
        [[NavigationLink]](value: p) { Text(p.nombre) }
    }
}
`, ['NavigationController', 'TabView', 'Sheet']),
      Q('¿Qué protocolo necesita un elemento para usarse en `List(items)` sin `id:`?', ['`Codable`', '`Identifiable`', '`Equatable`', '`Sendable`'], 1, '`Identifiable` aporta un `id` estable para que SwiftUI sepa qué fila es cuál.'),
    ], 0),

    L('persistencia', 'Persistencia: dónde guardar los datos', [
      T('<p>Según el tipo de dato elige el almacén correcto. <b>SwiftData</b> (iOS 17+) es la forma moderna de persistir modelos; Core Data sigue siendo muy usado.</p>'),
      M('Almacén → ideal para', [
        ['`UserDefaults`', 'Preferencias pequeñas (tema, flags)'],
        ['`Keychain`', 'Secretos: tokens y contraseñas'],
        ['`FileManager`', 'Archivos y documentos (JSON, imágenes)'],
        ['`SwiftData / Core Data`', 'Modelos relacionales y consultas'],
      ]),
      C(S`
import SwiftData

@Model
final class Tarea {
    var titulo: String
    var hecha: Bool
    init(titulo: String, hecha: Bool = false) { self.titulo = titulo; self.hecha = hecha }
}

struct TareasView: View {
    @Environment(\.modelContext) private var contexto
    @Query(sort: \Tarea.titulo) private var tareas: [Tarea]

    var body: some View {
        List(tareas) { t in Text(t.titulo) }
        Button("Añadir") { contexto.insert(Tarea(titulo: "Aprender Swift")) }
    }
}
`, 'SwiftData.swift'),
      Q('¿Dónde guardarías un token de sesión?', ['`UserDefaults`', 'En una variable global', '`Keychain`', 'En un archivo de texto'], 2, 'UserDefaults no está cifrado. El Keychain está diseñado para secretos.'),
    ], 0),
  ],
};

export default world;
