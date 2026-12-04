import type { World } from '../../../types';
import { BUG, C, CMP, F, L, M, Q, S, T, W } from '../../helpers';

const world: World = {
  id: 'swiftui-pro', emoji: '🎨', color: '#5eead4', level: 'Avanzado+',
  title: 'SwiftUI Maestro',
  desc: 'ViewModifiers propios, animaciones, layout, identidad y rendimiento, navegación con router y Observation.',
  lessons: [

    L('modifiers', 'ViewModifiers y componentes reutilizables', [
      T('<p>En apps reales no repites estilos: creas <b>ViewModifiers</b> y <b>componentes</b> propios (un mini <i>design system</i>). Un modificador encapsula un conjunto de modificadores; una extensión de <code>View</code> lo hace cómodo de usar.</p>'),
      C(S`
struct TarjetaStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 16))
            .shadow(radius: 8, y: 4)
    }
}
extension View {
    func tarjeta() -> some View { modifier(TarjetaStyle()) }
}

// Componente con @ViewBuilder
struct Seccion<Contenido: View>: View {
    let titulo: String
    @ViewBuilder var contenido: () -> Contenido
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(titulo).font(.headline)
            contenido()
        }.tarjeta()
    }
}

Seccion(titulo: "Hola") { Text("Mundo"); Image(systemName: "star") }
`, 'DesignSystem.swift'),
      CMP('Quieres aplicar el mismo estilo de tarjeta en 20 pantallas. ¿Qué es mejor?', S`
Text("Hola")
    .padding().background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 16))
    .shadow(radius: 8, y: 4)
// (copiado y pegado en cada pantalla)
`, S`
Text("Hola").tarjeta()
// ViewModifier reutilizable en un único lugar
`, 'b', 'Un cambio de diseño se hace en UN sitio. Copiar y pegar estilos es deuda técnica.'),
      F('Completa el modificador.', S`
struct Resaltado: [[ViewModifier]] {
    func [[body]](content: Content) -> some View {
        content.foregroundStyle(.yellow)
    }
}
`, ['View', 'Style', 'render']),
    ], 0),

    L('animaciones', 'Animaciones: springs, transiciones y matchedGeometryEffect', [
      T('<p>Las animaciones en SwiftUI son <b>declarativas</b>: describes el estado final y SwiftUI interpola. Un <code>.spring</code> se define por su rigidez y amortiguación. Juega con la física:</p>'),
      W('spring'),
      C(S`
struct LikeButton: View {
    @State private var liked = false
    @Namespace private var ns

    var body: some View {
        VStack {
            Image(systemName: liked ? "heart.fill" : "heart")
                .font(.system(size: 60))
                .foregroundStyle(liked ? .red : .gray)
                .scaleEffect(liked ? 1.2 : 1)
                .animation(.spring(response: 0.4, dampingFraction: 0.5), value: liked)
                .onTapGesture { liked.toggle() }

            if liked {
                Text("¡Gracias!")
                    .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(.easeInOut, value: liked)
    }
}
// withAnimation { liked.toggle() }  → anima TODOS los cambios dentro del bloque
// matchedGeometryEffect(id:in:)     → transición "héroe" entre dos vistas
`, 'Like.swift'),
      Q('Quieres un efecto con rebote al final. ¿Qué `dampingFraction` eliges?', ['1.0', '0.3 – 0.6', '2.0', 'No influye'], 1, 'Menor de 1 = subamortiguado (rebota). 1.0 llega sin rebotar.'),
      Q('¿Qué diferencia hay entre `.animation(_:value:)` y `withAnimation`?', ['Son idénticos', '`.animation(value:)` anima los cambios de una vista cuando cambia ese valor; `withAnimation` anima todo lo que cambie dentro del bloque', 'Solo uno funciona en iOS 17', '`withAnimation` es para UIKit'], 1, 'Scoping distinto: uno vive en la vista, el otro en la mutación de estado.'),
    ], 0),

    L('layout', 'Layout: GeometryReader, alignment guides y Layout protocol', [
      T('<p>El layout de SwiftUI sigue 3 pasos: <b>el padre propone un tamaño → el hijo elige el suyo → el padre lo coloca</b>. Entender esto evita el 90% de "¿por qué no se ve como esperaba?". Para casos especiales hay <code>GeometryReader</code>, <i>alignment guides</i> y el protocolo <code>Layout</code> (iOS 16+).</p>'),
      C(S`
// El padre propone, el hijo decide
Text("Hola")
    .frame(width: 200)          // propone 200 al Text
    .background(.blue)          // ← el fondo mide lo que mide el frame (200)

// Layout propio: coloca vistas en círculo
struct Radial: Layout {
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        proposal.replacingUnspecifiedDimensions()
    }
    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let r = min(b.width, b.height) / 2
        for (i, v) in subviews.enumerated() {
            let a = 2 * .pi * Double(i) / Double(subviews.count)
            v.place(at: CGPoint(x: b.midX + r * cos(a), y: b.midY + r * sin(a)), anchor: .center, proposal: .unspecified)
        }
    }
}
`, 'Layout.swift'),
      M('Herramienta → cuándo usarla', [
        ['`GeometryReader`', 'Necesitas conocer el tamaño disponible'],
        ['`ViewThatFits`', 'Elegir la primera variante que quepa'],
        ['`Layout` protocol', 'Layouts totalmente personalizados'],
        ['`.alignmentGuide`', 'Alinear vistas de contenedores distintos'],
        ['`LazyVStack`', 'Listas largas que cargan bajo demanda'],
      ]),
      Q('¿Quién decide el tamaño final de un `Text`?', ['El padre', 'El propio Text, a partir del tamaño propuesto', 'El GeometryReader siempre', 'El sistema operativo'], 1, 'El padre propone, el hijo elige. Por eso `Text` toma solo el espacio que necesita.'),
    ], 0),

    L('rendimiento', 'Identidad, diffing y rendimiento', [
      T('<p>SwiftUI decide qué redibujar comparando <b>identidad</b> (¿es la misma vista?) y <b>estado</b>. Reglas de oro: <b>ids estables y únicos</b>, <code>body</code> barato, subvistas pequeñas, listas con <code>Lazy</code>, y nada de trabajo pesado dentro de <code>body</code>.</p>'),
      BUG('Esta vista se vuelve lentísima con 10.000 elementos. ¿Qué línea es el problema?', S`
struct ListaView: View {
    let items: [Producto]
    var body: some View {
        let ordenados = items.sorted { $0.nombre < $1.nombre }
        List(ordenados) { p in
            Text(p.nombre)
        }
    }
}
`, 4, 'Ordenar dentro de `body` repite el trabajo en CADA redibujado. Ordena una vez (en el ViewModel/Controller o con una propiedad cacheada).'),
      CMP('¿Qué `ForEach` es más correcto si los elementos pueden reordenarse o borrarse?', S`
ForEach(items.indices, id: \.self) { i in
    FilaView(item: items[i])
}
`, S`
ForEach(items) { item in          // Item: Identifiable con id estable
    FilaView(item: item)
}
`, 'b', 'Usar índices como id rompe la identidad al insertar/borrar (animaciones raras, estado cruzado). Con `Identifiable` cada fila conserva su identidad.'),
      Q('¿Qué herramienta de Xcode te muestra por qué se re-evalúa `body`?', ['`Self._printChanges()` y el instrumento "SwiftUI"', 'Solo los logs de consola', 'Xcode Previews', 'TestFlight'], 0, '`let _ = Self._printChanges()` dentro de `body` + el template SwiftUI de Instruments muestran qué cambió.'),
    ], 0),

    L('router', 'Navegación con Router y NavigationPath', [
      T('<p>En apps grandes la navegación no debe vivir dentro de las vistas. Se centraliza en un <b>Router/Coordinator</b> observable que posee el <code>NavigationPath</code>: es el equivalente SwiftUI del Coordinator de UIKit y encaja perfecto con MMVC (el Controller pide navegar, el Router ejecuta).</p>'),
      C(S`
enum Ruta: Hashable {
    case detalle(Producto.ID)
    case ajustes
}

@Observable
final class Router {
    var path = NavigationPath()
    func ir(_ r: Ruta) { path.append(r) }
    func volver() { path.removeLast() }
    func raiz() { path = NavigationPath() }
}

struct RaizView: View {
    @State private var router = Router()
    var body: some View {
        NavigationStack(path: $router.path) {
            ListaView()
                .navigationDestination(for: Ruta.self) { ruta in
                    switch ruta {
                    case .detalle(let id): DetalleView(id: id)
                    case .ajustes: AjustesView()
                    }
                }
        }
        .environment(router)
    }
}
// En cualquier vista hija: @Environment(Router.self) var router → router.ir(.ajustes)
`, 'Router.swift'),
      Q('¿Qué ventaja da centralizar la navegación en un Router?', ['Menos líneas siempre', 'Permite deep links, testear flujos y desacoplar vistas', 'Evita usar NavigationStack', 'Mejora el rendimiento del GPU'], 1, 'Con un path en un objeto observable puedes navegar desde código: deep links, notificaciones push, flujos de onboarding, tests…'),
      F('Enlaza la pila de navegación al router.', S`
NavigationStack([[path]]: $router.path) {
    Inicio()
}
`, ['stack', 'items', 'root']),
    ], 0),

    L('observation', 'Observation (@Observable) vs ObservableObject', [
      T('<p>El macro <code>@Observable</code> (iOS 17+) reemplaza a <code>ObservableObject</code> + <code>@Published</code>. Gran diferencia: SwiftUI sólo se actualiza para las <b>propiedades que la vista realmente lee</b>, no para cualquier cambio del objeto. Menos redibujados y menos boilerplate.</p>'),
      CMP('¿Cuál de estos modelos hace redibujados más precisos?', S`
class Perfil: ObservableObject {
    @Published var nombre = ""
    @Published var edad = 0
}
// Cambiar 'edad' re-evalúa TODAS las vistas que observan Perfil
`, S`
@Observable class Perfil {
    var nombre = ""
    var edad = 0
}
// Cambiar 'edad' solo afecta a vistas que leen 'edad'
`, 'b', 'Observation rastrea los accesos por propiedad dentro de `body`.'),
      M('Antes (iOS ≤16) → Ahora (iOS 17+)', [
        ['`ObservableObject`', '`@Observable`'],
        ['`@StateObject`', '`@State`'],
        ['`@ObservedObject`', 'simplemente una propiedad (o `@Bindable`)'],
        ['`@EnvironmentObject`', '`@Environment(Tipo.self)`'],
      ]),
      Q('Tienes un `@Observable class Ajustes` y quieres bindings (`$ajustes.tema`) en un `Toggle`. ¿Qué usas?', ['`@Published`', '`@Bindable`', '`@StateObject`', 'No es posible'], 1, '`@Bindable var ajustes: Ajustes` te da los `$` para crear bindings a las propiedades.'),
    ], 0),
  ],
};

export default world;
