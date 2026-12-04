import type { World } from '../../../types';
import { A, C, F, L, M, O, Q, S, T, TIP, W, WARN } from '../../helpers';

const world: World = {
  id: 'arquitecturas', emoji: '🏰', color: '#ff9a3d', level: 'Experto',
  title: 'Torre de Arquitecturas',
  desc: 'MVC, MVVM, MMVC, MVP, VIPER, Clean Architecture y Redux/TCA con diagramas animados.',
  lessons: [

    L('porque', '¿Por qué importa la arquitectura?', [
      T('<p>Una arquitectura es el <b>mapa</b> que dice dónde vive cada responsabilidad. Sin ella aparece el temido <b>Massive View Controller</b>: una pantalla con 2.000 líneas que pinta, llama a la red, valida y navega.</p><p>Todas las arquitecturas de esta torre persiguen lo mismo: <b>separación de responsabilidades</b>, <b>testabilidad</b> y <b>cambios baratos</b>. Se apoyan en SOLID:</p>'),
      M('Principio SOLID → idea', [
        ['**S** · Single Responsibility', 'Una clase, una razón para cambiar'],
        ['**O** · Open/Closed', 'Abierto a extensión, cerrado a modificación'],
        ['**L** · Liskov', 'Los subtipos deben poder sustituir al tipo base'],
        ['**I** · Interface Segregation', 'Protocolos pequeños y específicos'],
        ['**D** · Dependency Inversion', 'Depende de abstracciones, no de concretos'],
      ]),
      Q('Tu ViewController hace la llamada HTTP, parsea JSON, valida formularios y navega. ¿Qué principio rompe principalmente?', ['Liskov', 'Single Responsibility', 'Open/Closed', 'Ninguno'], 1, 'Tiene demasiadas razones para cambiar: red, validación, UI y navegación.'),
      TIP('No hay una arquitectura "mejor": hay la que encaja con tu equipo, tu UI (SwiftUI/UIKit) y la complejidad del negocio. Al final de la torre tienes un asistente para elegir 🧙.'),
    ], 0),

    L('mvc', 'MVC: el clásico de Apple', [
      T('<p><b>Model-View-Controller</b> es el patrón por defecto de UIKit. El <b>Controller</b> es el intermediario: recibe acciones de la View, actualiza el Model y refresca la View.</p>'),
      A('mvc'),
      C(S`
// Model
struct Tarea { var titulo: String; var hecha: Bool }

// Controller
final class TareasViewController: UIViewController {
    private var tareas: [Tarea] = []
    @IBOutlet private var tabla: UITableView!

    override func viewDidLoad() {
        super.viewDidLoad()
        tareas = [Tarea(titulo: "Estudiar MVC", hecha: false)]
        tabla.reloadData()
    }
    @IBAction private func agregarTapped() {
        tareas.append(Tarea(titulo: "Nueva", hecha: false))
        tabla.reloadData()
    }
}
`, 'TareasViewController.swift'),
      WARN('En la práctica, el Controller termina sabiendo de red, formato, validación y navegación → <b>Massive View Controller</b>. Las siguientes arquitecturas nacen para repartir esa carga.'),
      Q('En MVC de Apple, ¿quién actualiza la View?', ['El Model directamente', 'El Controller', 'Otra View', 'El Router'], 1, 'La View es pasiva: el Controller la configura y escucha sus eventos.'),
    ], 0),

    L('mvvm', 'MVVM: el mejor amigo de SwiftUI', [
      T('<p><b>Model-View-ViewModel</b> mueve la lógica de presentación a un <b>ViewModel</b> que no conoce a la View. La View se <b>enlaza</b> (binding) al estado del ViewModel y se redibuja sola. Es la arquitectura natural de SwiftUI.</p>'),
      A('mvvm'),
      C(S`
// Model
struct Tarea: Identifiable { let id = UUID(); var titulo: String }

// ViewModel (sin importar UIKit/SwiftUI)
@Observable
final class TareasViewModel {
    private(set) var tareas: [Tarea] = []
    private(set) var cargando = false
    private let servicio: TareasServicio

    init(servicio: TareasServicio) { self.servicio = servicio }

    func cargar() async {
        cargando = true
        tareas = (try? await servicio.obtener()) ?? []
        cargando = false
    }
}

// View
struct TareasView: View {
    @State var vm: TareasViewModel
    var body: some View {
        List(vm.tareas) { Text($0.titulo) }
            .overlay { if vm.cargando { ProgressView() } }
            .task { await vm.cargar() }
    }
}
`, 'TareasMVVM.swift'),
      Q('¿Qué NO debe importar un ViewModel bien diseñado?', ['Foundation', 'SwiftUI / UIKit', 'Combine', 'Swift Concurrency'], 1, 'Si el ViewModel importa UI, ya no puedes testearlo sin la capa visual y se mezclan responsabilidades.'),
      F('Marca la propiedad que la View observará.', S`
final class VM: ObservableObject {
    [[@Published]] var texto = ""
}
`, ['@State', '@Binding', '@Environment']),
    ], 0),

    L('mmvc', 'MMVC: Model + ModelView + View + Controller', [
      T('<p><b>MMVC</b> es una variante de <b>MVVM con un Controller explícito</b>. Divide en cuatro piezas con roles muy claros:</p><ul><li><b>Model</b>: datos puros del dominio (structs).</li><li><b>ModelView</b>: adapta el Model para la pantalla (textos formateados, estado de presentación). <i>No conoce UI.</i></li><li><b>View</b>: pinta el ModelView y reporta eventos. Cero lógica.</li><li><b>Controller</b>: <b>orquesta</b>: recibe eventos, llama a servicios, actualiza Model/ModelView y decide la navegación.</li></ul><p>Ventaja: el ModelView queda minúsculo y 100% testeable, y la lógica de orquestación tiene un hogar propio (el Controller) en lugar de inflar el ViewModel.</p>'),
      A('mmvc'),
      C(`Tareas/
├── Model/
│   └── Tarea.swift              // struct Tarea
├── ModelView/
│   └── TareaItemModelView.swift // texto, icono, estado listo para pintar
├── View/
│   └── TareasView.swift         // SwiftUI o UIKit, sin lógica
└── Controller/
    └── TareasController.swift   // orquesta servicios + estado`, 'Estructura de carpetas', 'plain'),
      C(S`
// Model: dato puro
struct Tarea { let id: UUID; var titulo: String; var hecha: Bool }

// ModelView: lo que la View necesita, ya formateado
struct TareaItemModelView: Identifiable {
    let id: UUID
    let titulo: String
    let icono: String
    init(_ t: Tarea) {
        id = t.id
        titulo = t.titulo
        icono = t.hecha ? "checkmark.circle.fill" : "circle"
    }
}

// Controller: orquesta
@Observable
final class TareasController {
    private(set) var items: [TareaItemModelView] = []
    private var tareas: [Tarea] = []
    private let repo: TareasRepositorio

    init(repo: TareasRepositorio) { self.repo = repo }

    func viewAparecio() async {
        tareas = (try? await repo.todas()) ?? []
        items = tareas.map(TareaItemModelView.init)
    }
    func alternar(_ id: UUID) {
        guard let i = tareas.firstIndex(where: { $0.id == id }) else { return }
        tareas[i].hecha.toggle()
        items = tareas.map(TareaItemModelView.init)
    }
}

// View: tonta
struct TareasView: View {
    @State var controller: TareasController
    var body: some View {
        List(controller.items) { item in
            Button { controller.alternar(item.id) } label: {
                Label(item.titulo, systemImage: item.icono)
            }
        }
        .task { await controller.viewAparecio() }
    }
}
`, 'Capas MMVC'),
      M('Capa → responsabilidad', [
        ['**Model**', 'Datos de negocio puros'],
        ['**ModelView**', 'Datos ya preparados para mostrar'],
        ['**View**', 'Dibuja y reporta eventos'],
        ['**Controller**', 'Orquesta servicios, estado y navegación'],
      ]),
      Q('En MMVC, el usuario toca "completar tarea". ¿Quién decide qué hacer con ese evento?', ['La View', 'El ModelView', 'El Controller', 'El Model'], 2, 'La View solo avisa; el Controller orquesta: actualiza el Model, regenera los ModelViews y la View se refresca.'),
      Q('¿Qué NO debe tener un ModelView?', ['Strings ya formateados', 'Llamadas de red', 'Nombres de iconos', 'Estado de presentación (seleccionado, color)'], 1, 'Un ModelView es una "foto" lista para pintar, sin efectos secundarios ni dependencias de red.'),
    ], 0),

    L('mvp', 'MVP: el Presenter manda', [
      T('<p><b>Model-View-Presenter</b> hace la View <b>completamente pasiva</b>: se comunica con el Presenter mediante un <b>protocolo</b>. El Presenter ordena a la View qué mostrar (<code>view.mostrar(...)</code>). Es muy fácil de testear con una View falsa.</p>'),
      A('mvp'),
      C(S`
protocol TareasView: AnyObject {
    func mostrar(tareas: [String])
    func mostrarError(_ mensaje: String)
}

final class TareasPresenter {
    private weak var view: TareasView?          // weak: evita ciclo View↔Presenter
    private let servicio: TareasServicio

    init(view: TareasView, servicio: TareasServicio) {
        self.view = view; self.servicio = servicio
    }

    func viewDidLoad() {
        Task {
            do {
                let tareas = try await servicio.obtener()
                view?.mostrar(tareas: tareas.map(\.titulo))
            } catch {
                view?.mostrarError("No se pudo cargar")
            }
        }
    }
}
`, 'TareasPresenter.swift'),
      Q('¿Por qué la referencia del Presenter a la View es `weak`?', ['Para que sea opcional por gusto', 'Para evitar un ciclo de retención View ↔ Presenter', 'Porque las vistas son structs', 'Para poder usar async'], 1, 'La View (ViewController) guarda al Presenter; si éste también retuviera fuerte a la View, ninguno se liberaría.'),
    ], 0),

    L('viper', 'VIPER: arquitectura para equipos grandes', [
      T('<p><b>VIPER</b> = <b>V</b>iew · <b>I</b>nteractor · <b>P</b>resenter · <b>E</b>ntity · <b>R</b>outer. Lleva Single Responsibility al extremo: cada módulo (pantalla) tiene 5 piezas, cada una con UNA tarea. Mucho código base, pero máxima separación y testabilidad.</p>'),
      A('viper'),
      C(`Login/
├── LoginView.swift          // UIViewController: pinta y reenvía eventos
├── LoginPresenter.swift     // lógica de presentación, decide qué mostrar y a dónde ir
├── LoginInteractor.swift    // casos de uso: reglas de negocio, red, BD
├── LoginRouter.swift        // navegación y ensamblado del módulo
├── LoginEntity.swift        // modelos de datos simples
└── LoginProtocols.swift     // contratos entre las piezas`, 'Un módulo VIPER', 'plain'),
      C(S`
protocol LoginViewProtocol: AnyObject { func mostrar(error: String) }
protocol LoginPresenterProtocol { func loginTapped(user: String, pass: String) }
protocol LoginInteractorInput { func autenticar(user: String, pass: String) }
protocol LoginInteractorOutput: AnyObject {
    func autenticacionExitosa(_ u: Usuario)
    func autenticacionFallida(_ e: Error)
}
protocol LoginRouterProtocol { func irAHome(con usuario: Usuario) }

final class LoginPresenter: LoginPresenterProtocol, LoginInteractorOutput {
    weak var view: LoginViewProtocol?
    var interactor: LoginInteractorInput!
    var router: LoginRouterProtocol!

    func loginTapped(user: String, pass: String) {
        interactor.autenticar(user: user, pass: pass)
    }
    func autenticacionExitosa(_ u: Usuario) { router.irAHome(con: u) }
    func autenticacionFallida(_ e: Error) { view?.mostrar(error: "Credenciales inválidas") }
}
`, 'LoginProtocols + Presenter'),
      M('Pieza VIPER → responsabilidad', [
        ['**View**', 'Pasiva: muestra y reenvía eventos al Presenter'],
        ['**Interactor**', 'Casos de uso y lógica de negocio'],
        ['**Presenter**', 'Prepara datos para la View y coordina'],
        ['**Entity**', 'Modelos de datos'],
        ['**Router**', 'Navegación y creación de módulos'],
      ]),
      O('El usuario toca "Iniciar sesión". Ordena el flujo.', [
        '1. La View avisa al Presenter del tap',
        '2. El Presenter pide el caso de uso al Interactor',
        '3. El Interactor valida y consulta la red/datos (Entities)',
        '4. El Interactor devuelve el resultado al Presenter',
        '5. El Presenter manda mostrar error a la View o navegar con el Router',
      ], false),
      Q('¿Quién se encarga de navegar a la siguiente pantalla en VIPER?', ['La View', 'El Interactor', 'El Router (pedido por el Presenter)', 'La Entity'], 2, 'El Presenter decide *cuándo*, el Router sabe *cómo* (crear el módulo destino y presentarlo).'),
      WARN('VIPER añade mucho boilerplate. Úsalo cuando el equipo y la complejidad lo justifiquen; en apps pequeñas es matar moscas a cañonazos 🪰💥.'),
    ], 0),

    L('clean', 'Clean Architecture: la regla de la dependencia', [
      T('<p><b>Clean Architecture</b> (Uncle Bob) organiza el código en capas concéntricas. <b>La regla de oro: las dependencias apuntan hacia adentro</b>. El Dominio (casos de uso + entidades) no conoce ni la UI ni la base de datos: define <b>protocolos</b> que la capa de Datos implementa.</p>'),
      A('clean'),
      C(S`
// DOMAIN (puro Swift, sin frameworks)
struct Usuario { let id: Int; let nombre: String }

protocol UsuarioRepositorio {              // contrato definido en Domain
    func obtener(id: Int) async throws -> Usuario
}
struct ObtenerUsuarioUseCase {
    let repo: UsuarioRepositorio
    func ejecutar(id: Int) async throws -> Usuario { try await repo.obtener(id: id) }
}

// DATA (implementa el contrato)
struct UsuarioRepositorioAPI: UsuarioRepositorio {
    let cliente: APIClient
    func obtener(id: Int) async throws -> Usuario {
        let dto: UsuarioDTO = try await cliente.get("/users/\(id)")
        return Usuario(id: dto.id, nombre: dto.name)    // DTO → Entity
    }
}

// PRESENTATION usa el UseCase (MVVM, MMVC, MVP... lo que quieras)
`, 'Domain + Data'),
      Q('¿Quién define el protocolo `UsuarioRepositorio`?', ['La capa de Datos', 'La capa de Dominio', 'La UI', 'El servidor'], 1, 'Dependency Inversion: el dominio define lo que NECESITA y Data se adapta implementándolo.'),
      Q('¿Qué ventaja principal da la regla de la dependencia?', ['El proyecto compila más rápido', 'Puedes cambiar API/BD/UI sin tocar las reglas de negocio', 'No necesitas protocolos', 'Evita usar async'], 1, 'Lo estable (negocio) no depende de lo volátil (frameworks, red, UI).'),
    ], 0),

    L('tca', 'Redux / TCA: flujo unidireccional', [
      T('<p>En arquitecturas tipo <b>Redux</b> y <b>TCA</b> (The Composable Architecture) hay <b>una sola fuente de verdad</b> (<code>State</code>), todo cambio ocurre por <b>Acciones</b> y un <b>Reducer</b> (función pura) calcula el nuevo estado. Los efectos secundarios (red…) se modelan aparte y devuelven nuevas acciones.</p>'),
      A('tca'),
      C(S`
// Mini-Redux en Swift puro
struct ContadorState: Equatable { var valor = 0; var cargando = false }

enum ContadorAction {
    case sumar, restar
    case cargarPresionado
    case cargaTerminada(Int)
}

func reducer(_ s: inout ContadorState, _ a: ContadorAction) -> Effect? {
    switch a {
    case .sumar:   s.valor += 1; return nil
    case .restar:  s.valor -= 1; return nil
    case .cargarPresionado:
        s.cargando = true
        return .run { await .cargaTerminada(try await api.numero()) }   // efecto
    case .cargaTerminada(let n):
        s.cargando = false; s.valor = n; return nil
    }
}
`, 'Reducer.swift'),
      TIP('Con TCA (librería de Point-Free) obtienes composición de features, pruebas exhaustivas del estado y dependencias inyectables, a cambio de una curva de aprendizaje mayor.'),
      Q('¿Cómo se modifica el estado en una arquitectura Redux?', ['Cualquier vista lo cambia directamente', 'Enviando una acción que procesa el reducer', 'Con variables globales', 'Con el Router'], 1, 'Flujo unidireccional: View → Action → Reducer → State → View. Predecible y fácil de depurar.'),
    ], 0),

    L('elige', 'El asistente: ¿qué arquitectura elijo?', [
      T('<p>Responde 5 preguntas sobre tu proyecto y el asistente te recomendará un top 3. 🧙 (Es una guía orientativa, no una ley.)</p>'),
      W('decider'),
      M('Arquitectura → mejor encaja con…', [
        ['**MVC**', 'Apps pequeñas / prototipos en UIKit'],
        ['**MVVM**', 'SwiftUI y la mayoría de apps'],
        ['**MMVC**', 'Orquestación explícita sin inflar el ViewModel'],
        ['**VIPER**', 'Equipos grandes, módulos muy aislados'],
        ['**TCA / Redux**', 'Estado complejo, pruebas exhaustivas'],
      ]),
      Q('Tu app es un MVP sencillo en SwiftUI con 2 desarrolladores. ¿Qué tiene más sentido?', ['VIPER completo', 'MVVM (o MMVC) con servicios inyectados', 'Clean con 7 capas', 'Todo en una vista gigante'], 1, 'Elige la arquitectura mínima que resuelva tu complejidad real. Siempre puedes evolucionar después.'),
    ], 0),
  ],
};

export default world;
