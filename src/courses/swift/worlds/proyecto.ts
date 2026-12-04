import type { World } from '../../../types';
import { BUG, C, CHK, CMP, L, Q, S, SORT, T, TIP } from '../../helpers';

const world: World = {
  id: 'proyecto', emoji: '🚀', color: '#d946ef', level: 'Maestría',
  title: 'Proyecto Final: TareasPro',
  desc: 'Construye una app real de principio a fin: offline-first, Clean + MMVC, DI, tests y release. Misiones prácticas en Xcode.',
  lessons: [

    L('p-plan', 'Misión 1 · Diseña antes de programar', [
      T('<p>Vas a construir <b>TareasPro</b>: una app de tareas profesional. Requisitos:</p><ul><li>Lista, crear, completar y borrar tareas.</li><li><b>Offline-first</b> con SwiftData y sincronización remota simulada.</li><li>Arquitectura <b>Clean + MMVC</b> por feature.</li><li>Dependencias inyectadas por protocolos.</li><li>Tests unitarios del Controller y del UseCase.</li></ul><p>Los profesionales diseñan antes de abrir Xcode. Responde y luego pasa a la misión práctica.</p>'),
      SORT('Clasifica cada requisito: ¿es funcional (qué hace) o no funcional (cómo debe comportarse)?', ['Funcional', 'No funcional'], [
        ['El usuario puede marcar una tarea como completada', 0],
        ['La app debe funcionar sin conexión', 1],
        ['El usuario puede borrar tareas', 0],
        ['La lista debe cargar en menos de 300 ms', 1],
        ['Las tareas se sincronizan con el servidor', 0],
        ['El código debe tener tests de la lógica de negocio', 1],
      ]),
      Q('¿Por qué conviene definir primero el Dominio (entidades y casos de uso)?', ['Porque es lo más fácil', 'Porque es lo más estable y no depende de UI ni de red: guía el resto', 'Porque Xcode lo exige', 'No conviene'], 1, 'El negocio cambia menos que la UI o la API; empezar por él da cimientos firmes.'),
      CHK('Misión: crea el proyecto y la estructura base.', [
        'Crea un proyecto SwiftUI **TareasPro** (iOS 17+) con tests habilitados',
        'Crea las carpetas `Features/Tareas/{Domain,Data,Presentation}`',
        'Añade `SwiftLint` por SPM o Homebrew (opcional, recomendado)',
        'Haz tu primer commit en git con un `.gitignore` de Xcode',
      ]),
    ], 0),

    L('p-dominio', 'Misión 2 · Dominio y datos', [
      T('<p>Primero lo estable: <b>entidades, casos de uso y contrato del repositorio</b>. Nada de UIKit, SwiftUI ni URLSession aquí.</p>'),
      C(S`
// Domain/Tarea.swift
struct Tarea: Identifiable, Equatable, Sendable {
    let id: UUID
    var titulo: String
    var hecha: Bool
}

// Domain/TareasRepositorio.swift
protocol TareasRepositorio: Sendable {
    func todas() async throws -> [Tarea]
    func guardar(_ t: Tarea) async throws
    func borrar(id: UUID) async throws
}

// Domain/AlternarTareaUseCase.swift
struct AlternarTareaUseCase {
    let repo: TareasRepositorio
    func ejecutar(_ t: Tarea) async throws -> Tarea {
        var copia = t
        copia.hecha.toggle()
        try await repo.guardar(copia)
        return copia
    }
}
`, 'Domain'),
      BUG('Este UseCase viola la regla de la dependencia. ¿Qué línea es el problema?', S`
import SwiftUI

struct CrearTareaUseCase {
    let repo: TareasRepositorio
    func ejecutar(titulo: String) async throws {
        guard !titulo.isEmpty else { return }
        try await repo.guardar(Tarea(id: UUID(), titulo: titulo, hecha: false))
    }
}
`, 1, 'El Dominio no debe importar SwiftUI (ni UIKit): debe ser Swift puro, testeable sin la capa visual.'),
      CHK('Misión: implementa Domain y un repositorio en memoria.', [
        'Crea `Tarea`, `TareasRepositorio` y 2 UseCases (`Crear`, `Alternar`)',
        'Crea `TareasRepoEnMemoria` (un `actor` que guarda en un array) para empezar',
        'Escribe 3 tests de `AlternarTareaUseCase` con un repo falso',
        'Reemplaza el repo en memoria por una implementación con **SwiftData**',
      ]),
    ], 0),

    L('p-ui', 'Misión 3 · Presentación MMVC', [
      T('<p>Ahora la capa visual con <b>MMVC</b>: el <b>Controller</b> orquesta UseCases, genera <b>ModelViews</b> y la <b>View</b> solo pinta y reporta eventos.</p>'),
      CMP('¿Dónde debe vivir la lógica "al tocar una tarea, alternarla y refrescar la lista"?', S`
struct TareasView: View {
    @State var tareas: [Tarea] = []
    var body: some View {
        List(tareas) { t in
            Button(t.titulo) {
                Task {
                    var c = t; c.hecha.toggle()
                    try? await URLSession.shared.upload(c)   // lógica + red en la View
                    tareas = try await repo.todas()
                }
            }
        }
    }
}
`, S`
struct TareasView: View {
    @State var controller: TareasController
    var body: some View {
        List(controller.items) { item in
            Button(item.titulo) { Task { await controller.alternar(item.id) } }
        }
    }
}
// El Controller llama al UseCase y regenera los ModelViews
`, 'b', 'La View solo pinta y reporta; el Controller orquesta. Así puedes testear la lógica sin UI.'),
      C(S`
@MainActor @Observable
final class TareasController {
    private(set) var items: [TareaModelView] = []
    private var tareas: [Tarea] = []
    private let alternar: AlternarTareaUseCase
    private let repo: TareasRepositorio

    init(repo: TareasRepositorio) {
        self.repo = repo
        self.alternar = AlternarTareaUseCase(repo: repo)
    }
    func cargar() async {
        tareas = (try? await repo.todas()) ?? []
        items = tareas.map(TareaModelView.init)
    }
    func alternar(_ id: UUID) async {
        guard let t = tareas.first(where: { $0.id == id }),
              let nueva = try? await alternar.ejecutar(t) else { return }
        if let i = tareas.firstIndex(where: { $0.id == id }) { tareas[i] = nueva }
        items = tareas.map(TareaModelView.init)
    }
}
`, 'TareasController.swift'),
      CHK('Misión: construye la UI.', [
        'Crea `TareaModelView` (título, icono según `hecha`, accesibilidad)',
        'Crea `TareasController` con `cargar()` y `alternar(_:)`',
        'Crea `TareasView` que solo pinta `controller.items`',
        'Ensambla todo en un *composition root* (`App`) inyectando el repositorio',
        'Añade un botón para crear tareas y swipe para borrar',
      ]),
    ], 0),

    L('p-release', 'Misión 4 · Tests, calidad y release', [
      T('<p>Un proyecto profesional se entrega <b>probado, medido y empaquetado</b>. Cierra el ciclo:</p>'),
      C(S`
@MainActor
final class TareasControllerTests: XCTestCase {
    func testAlternarActualizaItems() async {
        let repo = RepoFalso(tareas: [Tarea(id: UUID(), titulo: "A", hecha: false)])
        let sut = TareasController(repo: repo)
        await sut.cargar()

        await sut.alternar(sut.items[0].id)

        XCTAssertEqual(sut.items[0].icono, "checkmark.circle.fill")
    }
}
`, 'TareasControllerTests.swift'),
      Q('¿Qué tipo de test es `TareasControllerTests` con un repositorio falso?', ['UI test', 'Test unitario aislado', 'Test de integración con red real', 'Snapshot test'], 1, 'Aísla el Controller sustituyendo la dependencia por un doble de prueba.'),
      CHK('Misión: calidad y publicación.', [
        'Cubre con tests el UseCase y el Controller (≥ 70% de cobertura en esas capas)',
        'Ejecuta Instruments (Leaks y Time Profiler) y corrige lo que aparezca',
        'Revisa accesibilidad: VoiceOver, Dynamic Type y modo oscuro',
        'Configura CI (Xcode Cloud o GitHub Actions) que compile y pruebe en cada push',
        'Sube un build a TestFlight y pruébalo en tu dispositivo',
      ]),
      TIP('🎓 Al completar esta misión ya has recorrido todo el camino: de `let` a una app con arquitectura profesional. Ahora publícala, enséñala y sigue iterando.'),
    ], 0),
  ],
};

export default world;
