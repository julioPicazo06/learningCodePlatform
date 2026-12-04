import type { World } from '../../../types';
import { A, C, L, M, Q, S, SORT, T, W } from '../../helpers';

const world: World = {
  id: 'arq-pro', emoji: '🏗️', color: '#f97316', level: 'Experto+',
  title: 'Arquitectura Pro',
  desc: 'Coordinators, patrones de diseño, modularización, offline-first, networking profesional, seguridad y observabilidad.',
  lessons: [

    L('coordinator', 'Coordinator: separa la navegación', [
      T('<p>El patrón <b>Coordinator</b> saca la navegación de los ViewControllers. Cada flujo (login, onboarding, compra) tiene su Coordinator que crea pantallas, les inyecta dependencias y decide el siguiente paso. Funciona con MVC, MVVM, MMVC, VIPER (en VIPER el Router cumple un rol parecido).</p>'),
      A('coordinator'),
      C(S`
protocol Coordinator: AnyObject {
    var hijos: [Coordinator] { get set }
    func iniciar()
}

final class AppCoordinator: Coordinator {
    var hijos: [Coordinator] = []
    private let window: UIWindow
    private let nav = UINavigationController()

    init(window: UIWindow) { self.window = window }

    func iniciar() {
        window.rootViewController = nav
        window.makeKeyAndVisible()
        mostrarLogin()
    }
    private func mostrarLogin() {
        let vc = LoginViewController()
        vc.onLoginExitoso = { [weak self] in self?.mostrarHome() }   // la pantalla solo avisa
        nav.setViewControllers([vc], animated: false)
    }
    private func mostrarHome() { /* crea otro coordinator hijo… */ }
}
`, 'AppCoordinator.swift'),
      Q('¿Quién crea el `DetalleViewController` en el patrón Coordinator?', ['La lista', 'El Coordinator', 'El AppDelegate siempre', 'La BD'], 1, 'El Coordinator conoce el flujo y ensambla pantallas con sus dependencias.'),
      Q('¿Por qué el closure `onLoginExitoso` captura `[weak self]`?', ['Por estilo', 'Para evitar un ciclo de retención Coordinator ↔ ViewController', 'Porque self es opcional', 'Para que corra en otro hilo'], 1, 'El Coordinator retiene al VC (nav stack) y el VC retiene el closure: sin weak habría ciclo.'),
    ], 0),

    L('patrones', 'Patrones de diseño que sí usarás', [
      T('<p>Los patrones de diseño son soluciones probadas a problemas recurrentes. En iOS los verás todo el tiempo, aunque no los llames por su nombre:</p>'),
      M('Patrón → ejemplo en iOS', [
        ['**Delegate**', '`UITableViewDelegate`'],
        ['**Observer**', '`NotificationCenter`, Combine, `@Observable`'],
        ['**Factory**', 'Crear ViewControllers/ViewModels con dependencias'],
        ['**Strategy**', 'Intercambiar algoritmos tras un protocolo (ordenación, pago)'],
        ['**Adapter**', 'Envolver una librería de terceros con tu propio protocolo'],
        ['**Decorator**', 'Añadir comportamiento: caché sobre un repositorio'],
      ]),
      C(S`
// Strategy
protocol EstrategiaDescuento { func aplicar(_ precio: Double) -> Double }
struct SinDescuento: EstrategiaDescuento { func aplicar(_ p: Double) -> Double { p } }
struct Porcentaje: EstrategiaDescuento {
    let pct: Double
    func aplicar(_ p: Double) -> Double { p * (1 - pct / 100) }
}
struct Carrito { var estrategia: EstrategiaDescuento = SinDescuento() }

// Decorator: caché sobre cualquier repositorio
struct RepoConCache: UsuarioRepositorio {
    let base: UsuarioRepositorio
    let cache: Cache
    func obtener(id: Int) async throws -> Usuario {
        if let u = cache[id] { return u }
        let u = try await base.obtener(id: id)
        cache[id] = u
        return u
    }
}
`, 'Patrones.swift'),
      SORT('Clasifica cada situación con el patrón que la resuelve.', ['Adapter', 'Strategy', 'Observer'], [
        ['Envolver Alamofire detrás de tu protocolo `ClienteHTTP`', 0],
        ['Elegir en tiempo de ejecución entre pago con tarjeta, PayPal o Apple Pay', 1],
        ['Avisar a varias pantallas cuando cambia el usuario logueado', 2],
        ['Convertir un SDK con API Objective-C en una API Swift propia', 0],
        ['Cambiar el algoritmo de ordenación según el filtro elegido', 1],
        ['Suscribirse a `$texto` con Combine', 2],
      ]),
      Q('Quieres añadir caché a un repositorio sin modificarlo. ¿Qué patrón aplicas?', ['Singleton', 'Decorator', 'Observer', 'Builder'], 1, 'Un Decorator envuelve el original con el mismo protocolo añadiendo comportamiento (Open/Closed).'),
    ], 0),

    L('modular', 'Modularización con Swift Package Manager', [
      T('<p>Dividir la app en <b>módulos</b> (paquetes SPM locales) mejora los tiempos de compilación, fuerza límites claros y permite que equipos trabajen sin pisarse. La clave es el <b>grafo de dependencias</b>: debe ser un DAG (sin ciclos) y respetar capas.</p><p>Tu reto: deja el grafo sin violaciones.</p>'),
      W('modules'),
      C(S`
// Packages/Core/Package.swift
// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Core",
    platforms: [.iOS(.v16)],
    products: [.library(name: "Core", targets: ["Core"])],
    targets: [
        .target(name: "Core"),
        .testTarget(name: "CoreTests", dependencies: ["Core"])
    ]
)

// Packages/FeatureHome/Package.swift  → depende de Core y DesignSystem, NO de otras Features
// .package(path: "../Core"), .package(path: "../DesignSystem")
`, 'Package.swift'),
      Q('¿Por qué un Feature no debería depender de otro Feature?', ['Por estética', 'Crea acoplamiento y ciclos; la comunicación se hace vía App/Coordinator o protocolos en Core', 'Porque SPM lo prohíbe', 'Porque compila más lento'], 1, 'Los features deben ser intercambiables y aislados; el módulo App (composition root) los conecta.'),
      Q('¿Qué ventaja directa da dividir en módulos?', ['Todo compila siempre desde cero', 'Compilación incremental y tests por módulo', 'No hacen falta protocolos', 'Menos código'], 1, 'Si solo cambia un módulo, solo se recompila ese y los que dependen de él.'),
    ], 0),

    L('offline', 'Repository y offline-first', [
      T('<p>El <b>Repository</b> decide de dónde salen los datos (red, caché, BD) para que el resto de la app no lo sepa. En apps <b>offline-first</b> la fuente de verdad es la base de datos local; la red solo la sincroniza. Prueba las estrategias:</p>'),
      W('cache'),
      C(S`
protocol TareasRepositorio {
    func tareas() -> AsyncStream<[Tarea]>      // la UI observa la BD
    func refrescar() async throws              // sincroniza con la red
}

final class TareasRepoImpl: TareasRepositorio {
    let local: TareasLocal      // SwiftData / GRDB
    let remoto: TareasAPI

    func tareas() -> AsyncStream<[Tarea]> { local.observar() }

    func refrescar() async throws {
        let nuevas = try await remoto.todas()      // DTOs
        try await local.reemplazar(nuevas.map(\.entidad))
    }
}
`, 'TareasRepo.swift'),
      Q('En offline-first, ¿cuál es la fuente de verdad que la UI observa?', ['La API', 'La base de datos local', 'Una variable global', 'UserDefaults'], 1, 'La UI siempre lee del almacén local; la red solo actualiza ese almacén.'),
      Q('Un feed que debe verse al instante y luego refrescarse solo. ¿Qué estrategia?', ['Solo red', 'Stale-while-revalidate', 'Sin caché', 'Network-first sin fallback'], 1, 'Muestra la caché de inmediato y actualiza en segundo plano.'),
    ], 0),

    L('red-pro', 'Networking profesional: interceptores, refresh de token, reintentos', [
      T('<p>Un cliente HTTP serio centraliza: <b>autenticación</b> (añadir token), <b>refresh de token</b> cuando expira (¡una sola vez aunque fallen 10 peticiones a la vez!), <b>reintentos con backoff</b>, <b>paginación</b> y mapeo de errores. Simula los reintentos:</p>'),
      W('backoff'),
      C(S`
actor TokenStore {
    private var tarea: Task<String, Error>?
    func tokenValido() async throws -> String {
        if let t = tarea { return try await t.value }      // reutiliza el refresh en curso
        let t = Task { try await api.refrescarToken() }
        tarea = t
        defer { tarea = nil }
        return try await t.value
    }
}

struct Cliente {
    let tokens: TokenStore
    func pedir<T: Decodable>(_ req: URLRequest) async throws -> T {
        var r = req
        r.setValue("Bearer \(try await tokens.tokenValido())", forHTTPHeaderField: "Authorization")
        let (d, resp) = try await URLSession.shared.data(for: r)
        if (resp as? HTTPURLResponse)?.statusCode == 401 { /* refrescar y reintentar 1 vez */ }
        return try JSONDecoder().decode(T.self, from: d)
    }
}
`, 'Cliente.swift'),
      Q('Diez peticiones reciben 401 a la vez. ¿Qué haces?', ['Cada una refresca el token', 'Un único refresh compartido y todas esperan su resultado', 'Cerrar sesión', 'Ignorar el 401'], 1, 'Si no coordinas, lanzas 10 refreshes (y algunos servidores invalidan el token anterior). Un `actor` serializa el proceso.'),
      Q('¿Qué errores conviene reintentar con backoff?', ['400 Bad Request', '401 sin refresh', '503 / timeouts / errores de red transitorios', 'Todos, siempre'], 2, 'Se reintenta lo transitorio e idempotente. Reintentar un 400 no lo arregla nunca.'),
    ], 0),

    L('seguridad', 'Seguridad móvil esencial', [
      T('<p>La seguridad no es opcional. Lo mínimo que debe dominar un dev avanzado: <b>Keychain</b> para secretos, <b>ATS/HTTPS</b>, <b>certificate pinning</b> en datos sensibles, <b>biometría</b> (Face ID) y no confiar en el cliente.</p>'),
      SORT('¿Dónde guardarías cada dato?', ['Keychain 🔐', 'UserDefaults', 'Archivo / SwiftData'], [
        ['Token de acceso (JWT)', 0],
        ['Tema claro/oscuro elegido', 1],
        ['Contraseña del usuario', 0],
        ['Lista de tareas offline', 2],
        ['¿Ya vio el onboarding? (Bool)', 1],
        ['Clave de cifrado de la BD local', 0],
      ]),
      C(S`
import LocalAuthentication

func autenticar() async -> Bool {
    let ctx = LAContext()
    var error: NSError?
    guard ctx.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else { return false }
    return (try? await ctx.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics,
                                          localizedReason: "Accede a tus datos")) ?? false
}

// Keychain (esquema simplificado)
let query: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccount as String: "token",
    kSecValueData as String: Data("abc123".utf8),
    kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
]
SecItemAdd(query as CFDictionary, nil)
`, 'Seguridad.swift'),
      Q('¿Qué hace el certificate pinning?', ['Cifra la base de datos', 'Comprueba que el servidor presenta el certificado/clave esperado, frenando ataques man-in-the-middle', 'Acelera HTTPS', 'Reemplaza al Keychain'], 1, 'La app solo confía en tu certificado (o su clave pública), aunque un atacante instale un CA falso.'),
    ], 0),

    L('observabilidad', 'Logging, feature flags y observabilidad', [
      T('<p>Una app en producción necesita <b>visibilidad</b>: logs estructurados (<code>os.Logger</code>), métricas, reportes de crashes y <b>feature flags</b> para activar/desactivar funciones sin publicar versión. Mide, no adivines.</p>'),
      C(S`
import OSLog

extension Logger {
    static let red = Logger(subsystem: "com.miapp", category: "red")
}
Logger.red.info("GET /feed → \(status, privacy: .public)")
Logger.red.error("Fallo: \(error.localizedDescription, privacy: .private)")

// Feature flags desacoplados por protocolo
protocol FeatureFlags { func activo(_ f: Feature) -> Bool }
enum Feature: String { case nuevoCheckout, modoOscuroV2 }

struct FlagsRemotos: FeatureFlags {
    let valores: [String: Bool]                     // vienen de Remote Config
    func activo(_ f: Feature) -> Bool { valores[f.rawValue] ?? false }
}
`, 'Observabilidad.swift'),
      M('Herramienta → para qué', [
        ['**os.Logger**', 'Logging estructurado y con privacidad'],
        ['**Crashlytics / Sentry**', 'Reportes de crashes y errores en producción'],
        ['**MetricKit**', 'Métricas de rendimiento reales de usuarios'],
        ['**Feature flags**', 'Activar funciones sin nueva versión'],
      ]),
      Q('¿Por qué marcar `privacy: .private` en ciertos logs?', ['Para que pesen menos', 'Para no filtrar datos sensibles (emails, tokens) en logs legibles', 'Porque es obligatorio compilar', 'Para ocultar el subsystem'], 1, 'Los valores dinámicos se redactan por defecto; así protegemos la privacidad del usuario.'),
    ], 0),

    L('combo', 'Todo junto: Clean + MMVC por feature', [
      T('<p>Las arquitecturas se <b>combinan</b>. Un enfoque muy sólido: organiza el proyecto por <b>features</b> y, dentro de cada una, usa <b>Clean</b> para las capas (Domain / Data / Presentation) y <b>MMVC</b> en la capa de Presentation. Observa el recorrido de un dato:</p>'),
      A('cleanmmvc'),
      SORT('Ubica cada archivo en su capa.', ['Domain', 'Data', 'Presentation (MMVC)'], [
        ['`Usuario` (entidad)', 0],
        ['`ObtenerUsuarioUseCase`', 0],
        ['`UsuarioRepositorio` (protocolo)', 0],
        ['`UsuarioRepositorioAPI`', 1],
        ['`UsuarioDTO` + mapper', 1],
        ['`APIClient`', 1],
        ['`PerfilController`', 2],
        ['`PerfilModelView`', 2],
        ['`PerfilView`', 2],
      ]),
      C(`Features/
└── Perfil/
    ├── Domain/
    │   ├── Usuario.swift
    │   ├── UsuarioRepositorio.swift       // protocolo
    │   └── ObtenerUsuarioUseCase.swift
    ├── Data/
    │   ├── UsuarioDTO.swift
    │   ├── UsuarioMapper.swift
    │   └── UsuarioRepositorioAPI.swift
    └── Presentation/
        ├── PerfilController.swift
        ├── PerfilModelView.swift
        └── PerfilView.swift`, 'Estructura por feature', 'plain'),
      Q('¿Qué capa NO debe conocer URLSession?', ['Data', 'Domain y Presentation', 'Solo la View', 'Ninguna'], 1, 'Solo Data habla con el exterior; Domain y Presentation dependen de protocolos.'),
    ], 0),
  ],
};

export default world;
