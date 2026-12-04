import type { World } from '../../../types';
import { C, F, L, M, Q, S, T, TIP, W, WARN } from '../../helpers';

const world: World = {
  id: 'librerias', emoji: '🧰', color: '#2ed3e6', level: 'Avanzado',
  title: 'Bazar de Librerías',
  desc: 'Swift Package Manager, CocoaPods, Alamofire, Kingfisher, SnapKit, Lottie, RxSwift, Swinject, Firebase y más.',
  lessons: [

    L('gestores', 'Gestores de dependencias: SPM, CocoaPods, Carthage', [
      T('<p>Una <b>librería externa</b> ahorra tiempo… pero añade peso, riesgo y mantenimiento. Estas son las tres formas de incorporarlas:</p>'),
      M('Gestor → característica', [
        ['**Swift Package Manager**', 'Oficial de Apple, integrado en Xcode (recomendado)'],
        ['**CocoaPods**', 'Histórico, usa Podfile y genera un .xcworkspace'],
        ['**Carthage**', 'Descentralizado: compila frameworks binarios'],
        ['**XCFramework manual**', 'Arrastras un binario precompilado al proyecto'],
      ]),
      C(S`
// Package.swift (SPM)
// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MiApp",
    platforms: [.iOS(.v16)],
    dependencies: [
        .package(url: "https://github.com/Alamofire/Alamofire.git", from: "5.9.0"),
        .package(url: "https://github.com/onevcat/Kingfisher.git", from: "7.0.0"),
    ],
    targets: [
        .target(name: "MiApp", dependencies: ["Alamofire", "Kingfisher"])
    ]
)
`, 'Package.swift'),
      C(`# Podfile (CocoaPods)
platform :ios, '16.0'
use_frameworks!

target 'MiApp' do
  pod 'SnapKit', '~> 5.7'
  pod 'Lottie'
end`, 'Podfile', 'plain'),
      TIP('En Xcode: <b>File → Add Package Dependencies…</b> y pega la URL del repositorio. Fija versiones (`from:`, `exact:`) para builds reproducibles.'),
      Q('¿Qué gestor está integrado oficialmente en Xcode?', ['CocoaPods', 'Carthage', 'Swift Package Manager', 'npm'], 2, 'SPM viene con Xcode y es el estándar actual.'),
    ], 0),

    L('red', 'Networking: URLSession y Alamofire', [
      T('<p>Para red no necesitas librerías: <code>URLSession</code> con <code>async/await</code> es suficiente en la mayoría de apps. <b>Alamofire</b> añade ergonomía: interceptores, reintentos, validación, subida de archivos, etc.</p>'),
      C(S`
// 1) Nativo: URLSession + Codable
func obtenerUsuarios() async throws -> [Usuario] {
    let url = URL(string: "https://api.ejemplo.com/users")!
    let (data, respuesta) = try await URLSession.shared.data(from: url)
    guard (respuesta as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
    return try JSONDecoder().decode([Usuario].self, from: data)
}

// 2) Alamofire
import Alamofire

func obtenerConAlamofire() async throws -> [Usuario] {
    try await AF.request("https://api.ejemplo.com/users")
        .validate(statusCode: 200..<300)
        .serializingDecodable([Usuario].self)
        .value
}
`, 'Red.swift'),
      F('Descarga datos con URLSession y async/await.', S`
let (data, _) = try [[await]] URLSession.shared.[[data]](from: url)
`, ['async', 'fetch', 'download']),
      Q('Tu app solo hace GET/POST simples. ¿Qué recomiendas?', ['Alamofire sí o sí', '`URLSession` nativo: menos dependencias', 'Escribir sockets a mano', 'Usar WebView'], 1, 'Menos dependencias = menos riesgo. Añade Alamofire solo si de verdad aporta valor (interceptores, reintentos, etc.).'),
      TIP('Esconde la librería detrás de un protocolo (`ClienteHTTP`). Así puedes cambiar Alamofire por URLSession (o un mock) sin tocar el resto de tu app.'),
    ], 0),

    L('ui-libs', 'Imágenes, layout y animaciones: Kingfisher, SnapKit, Lottie', [
      T('<p>Tres clásicos del ecosistema que resuelven problemas comunes de UI:</p>'),
      M('Librería → para qué', [
        ['**Kingfisher / SDWebImage**', 'Descarga y cachea imágenes remotas'],
        ['**SnapKit**', 'Auto Layout con sintaxis declarativa (UIKit)'],
        ['**Lottie**', 'Animaciones vectoriales exportadas desde After Effects'],
        ['**SwiftLint**', 'Reglas de estilo automáticas'],
      ]),
      C(S`
import Kingfisher
imageView.kf.setImage(with: URL(string: "https://img.com/a.png"),
                      placeholder: UIImage(named: "placeholder"))

// SwiftUI: KFImage(url).resizable().scaledToFit()

import SnapKit
tarjeta.snp.makeConstraints { make in
    make.center.equalToSuperview()
    make.width.equalTo(220)
    make.height.equalTo(tarjeta.snp.width).multipliedBy(0.6)
}

import Lottie
let animacion = LottieAnimationView(name: "confeti")
animacion.loopMode = .loop
animacion.play()
`, 'Librerias UI.swift'),
      Q('¿Qué ventaja da Kingfisher frente a `AsyncImage` básico?', ['Nada', 'Caché en memoria/disco, placeholders, transformaciones y reintentos', 'Es más lento pero más bonito', 'Solo funciona offline'], 1, '`AsyncImage` no cachea de forma persistente; Kingfisher sí y ofrece muchas opciones.'),
    ], 0),

    L('reactivo', 'RxSwift vs Combine', [
      T('<p><b>RxSwift</b> (ReactiveX) y <b>Combine</b> (Apple) comparten ideas: flujos de eventos, operadores y suscripciones. RxSwift es multiplataforma, tiene muchos operadores y gran legado en apps UIKit; Combine es nativo y se integra con SwiftUI. Hoy, para código nuevo, <b>async/await + AsyncSequence</b> cubre muchos casos.</p>'),
      C(S`
// RxSwift
import RxSwift, RxCocoa
let bag = DisposeBag()

campoTexto.rx.text.orEmpty
    .debounce(.milliseconds(300), scheduler: MainScheduler.instance)
    .distinctUntilChanged()
    .subscribe(onNext: { print($0) })
    .disposed(by: bag)

// Equivalente en Combine
$texto.debounce(for: .milliseconds(300), scheduler: DispatchQueue.main)
      .removeDuplicates()
      .sink { print($0) }
      .store(in: &cancellables)
`, 'Rx vs Combine.swift'),
      M('RxSwift → Combine', [
        ['`DisposeBag`', '`Set<AnyCancellable>`'],
        ['`Observable`', '`Publisher`'],
        ['`distinctUntilChanged`', '`removeDuplicates`'],
        ['`BehaviorRelay`', '`CurrentValueSubject`'],
      ]),
      Q('¿Qué haría que elijas Combine sobre RxSwift en una app nueva con SwiftUI?', ['Que sea más antiguo', 'Es nativo (sin dependencia) y se integra con `@Published`', 'Que tenga menos operadores', 'No hay razón alguna'], 1, 'Menos dependencias externas y mejor integración con el ecosistema de Apple.'),
    ], 0),

    L('di', 'Inyección de dependencias: manual y Swinject', [
      T('<p>La <b>inyección de dependencias</b> consiste en <i>recibir</i> las dependencias en lugar de crearlas dentro. Con protocolos puedes cambiar la implementación (real, mock, falla) sin tocar el ViewModel/Controller. Pruébalo:</p>'),
      W('dependency'),
      C(S`
// Manual (¡suele ser suficiente!)
protocol UsuarioServicio { func nombre() async throws -> String }

final class PerfilViewModel {
    private let servicio: UsuarioServicio
    init(servicio: UsuarioServicio) { self.servicio = servicio }   // inyección por constructor
}

// Contenedor Swinject
import Swinject
let contenedor = Container()
contenedor.register(UsuarioServicio.self) { _ in UsuarioServicioAPI() }
contenedor.register(PerfilViewModel.self) { r in
    PerfilViewModel(servicio: r.resolve(UsuarioServicio.self)!)
}
let vm = contenedor.resolve(PerfilViewModel.self)!
`, 'DI.swift'),
      Q('¿Cuál es el mayor beneficio de la inyección por constructor?', ['Código más corto', 'Poder sustituir dependencias (mocks) y testear sin red real', 'Que no se necesitan protocolos', 'Que evita usar `let`'], 1, 'Facilita pruebas unitarias aisladas y reduce el acoplamiento.'),
      F('Inyecta el servicio por el inicializador.', S`
final class VM {
    private let servicio: Servicio
    [[init]](servicio: Servicio) { self.servicio = servicio }
}
`, ['func', 'deinit', 'lazy']),
    ], 0),

    L('backend', 'Backend y bases de datos de terceros', [
      T('<p>Antes de añadir un SDK pesado, pregúntate: <b>¿lo necesito?, ¿está mantenido?, ¿qué licencia tiene?, ¿cuánto pesa?, ¿hay alternativa nativa?</b> y <b>¿cómo lo aíslo?</b> (detrás de un protocolo).</p>'),
      M('Servicio/Librería → uso típico', [
        ['**Firebase**', 'Auth, Firestore, Analytics, Crashlytics, Push'],
        ['**Realm**', 'Base de datos móvil orientada a objetos'],
        ['**GRDB**', 'Capa Swift moderna sobre SQLite'],
        ['**Supabase**', 'Backend open source tipo Postgres + Auth'],
        ['**Sentry**', 'Monitoreo de errores y rendimiento'],
      ]),
      Q('Quieres usar una librería de un repo abandonado desde 2019. ¿Qué haces?', ['La usas sin dudar', 'Evalúas riesgo: alternativa mantenida, fork propio o implementación nativa', 'La copias y pegas sin licencia', 'Cambias la versión de iOS'], 1, 'Una dependencia sin mantenimiento acabará rompiéndose con nuevas versiones de Xcode/iOS.'),
      WARN('Aísla SIEMPRE las librerías de terceros detrás de tus propios protocolos (patrón <i>adapter</i>). Cambiarlas dolerá muchísimo menos.'),
    ], 0),
  ],
};

export default world;
