import type { World } from '../../../types';
import { C, F, L, M, O, Q, S, T, TIP } from '../../helpers';

const world: World = {
  id: 'calidad', emoji: '🧪', color: '#ff5470', level: 'Experto',
  title: 'Laboratorio de Calidad',
  desc: 'Testing con XCTest y Swift Testing, mocks, herramientas de calidad, CI/CD y publicación.',
  lessons: [

    L('testing', 'Testing: XCTest y Swift Testing', [
      T('<p>Una arquitectura limpia vale por lo fácil que es <b>probarla</b>. Tienes dos opciones: <b>XCTest</b> (clásico) y <b>Swift Testing</b> (nuevo, con macros <code>@Test</code> y <code>#expect</code>).</p>'),
      C(S`
// XCTest
import XCTest
final class CalculadoraTests: XCTestCase {
    func testSuma() {
        XCTAssertEqual(Calculadora().sumar(2, 3), 5)
    }
}

// Swift Testing (Xcode 16+)
import Testing
@Test func sumaBasica() {
    #expect(Calculadora().sumar(2, 3) == 5)
}

@Test("Descuento por rango", arguments: [(100, 90), (200, 180)])
func descuento(precio: Int, esperado: Int) {
    #expect(aplicarDescuento(precio) == esperado)
}
`, 'Tests.swift'),
      F('Escribe una aserción con Swift Testing.', S`
[[@Test]] func esPar() {
    [[#expect]](4 % 2 == 0)
}
`, ['@Check', '#assert', '@Spec']),
      Q('¿Qué hace `XCTAssertEqual(a, b)`?', ['Asigna a en b', 'Falla el test si a y b no son iguales', 'Imprime ambos valores', 'Ignora el test'], 1, 'Es una aserción: si los valores difieren, el test falla.'),
    ], 0),

    L('mocks', 'Mocks, stubs y el patrón AAA', [
      T('<p>Para testear un ViewModel/Controller sin red real, <b>inyectas un doble de prueba</b> (mock/stub/fake) que cumple el mismo protocolo. Estructura cada test con <b>AAA</b>: <i>Arrange</i> (preparar), <i>Act</i> (actuar), <i>Assert</i> (verificar).</p>'),
      C(S`
protocol TareasServicio { func obtener() async throws -> [String] }

struct TareasServicioStub: TareasServicio {
    var resultado: Result<[String], Error>
    func obtener() async throws -> [String] { try resultado.get() }
}

final class TareasVMTests: XCTestCase {
    func testCargarExito() async {
        // Arrange
        let vm = TareasViewModel(servicio: TareasServicioStub(resultado: .success(["A", "B"])))
        // Act
        await vm.cargar()
        // Assert
        XCTAssertEqual(vm.tareas.count, 2)
    }
}
`, 'TareasVMTests.swift'),
      O('Ordena las fases de un test AAA.', [
        '// Arrange: crear sut y dependencias falsas',
        '// Act: ejecutar la acción a probar',
        '// Assert: verificar el resultado esperado',
      ]),
      M('Doble de prueba → qué hace', [
        ['**Stub**', 'Devuelve respuestas predefinidas'],
        ['**Mock**', 'Verifica cómo fue llamado'],
        ['**Fake**', 'Implementación simplificada que funciona (BD en memoria)'],
        ['**Spy**', 'Registra llamadas para revisarlas después'],
      ]),
      Q('¿Por qué las arquitecturas con protocolos (MVVM, MMVC, VIPER, Clean) son más fáciles de testear?', ['Porque usan menos código', 'Porque puedes reemplazar dependencias reales por dobles de prueba', 'Porque no usan clases', 'Porque Xcode las prueba solo'], 1, 'Al depender de abstracciones, los tests aíslan la lógica sin red, disco ni UI.'),
    ], 0),

    L('herramientas', 'Herramientas de calidad y rendimiento', [
      T('<p>Escribir código es la mitad: hay que mantenerlo, medirlo y pulirlo. Estas son las herramientas esenciales del día a día:</p>'),
      M('Herramienta → uso', [
        ['**Instruments**', 'Perfilado: CPU, memoria, fugas, red'],
        ['**SwiftLint**', 'Reglas de estilo y malas prácticas'],
        ['**SwiftFormat**', 'Formatea el código automáticamente'],
        ['**Xcode Previews**', 'Ver la UI SwiftUI en vivo mientras programas'],
        ['**Memory Graph Debugger**', 'Encontrar ciclos de retención visualmente'],
      ]),
      Q('Sospechas de una fuga de memoria por un ciclo de retención. ¿Qué herramienta usas primero?', ['SwiftFormat', 'Memory Graph Debugger / Instruments (Leaks)', 'Xcode Previews', 'TestFlight'], 1, 'El Memory Graph muestra qué objetos siguen vivos y quién los retiene.'),
      TIP('Checklist de "listo para producción": tests pasando, sin warnings, SwiftLint limpio, sin fugas en Instruments, accesibilidad (VoiceOver, Dynamic Type) revisada, modo oscuro probado 🌙.'),
    ], 0),

    L('cicd', 'CI/CD y publicación en App Store', [
      T('<p>La <b>integración continua</b> compila y prueba cada cambio automáticamente; la <b>entrega continua</b> sube builds a testers y a la tienda sin trabajo manual.</p>'),
      M('Concepto/Herramienta → qué es', [
        ['**TestFlight**', 'Distribución de betas a testers'],
        ['**Xcode Cloud**', 'CI/CD oficial de Apple'],
        ['**Fastlane**', 'Automatiza builds, firmas y subida a la tienda'],
        ['**Provisioning Profile**', 'Vincula app, certificado y dispositivos/distribución'],
        ['**App Store Connect**', 'Portal de gestión y envío a revisión'],
      ]),
      C(`# Fastfile (Fastlane)
default_platform(:ios)

platform :ios do
  desc "Sube una beta a TestFlight"
  lane :beta do
    run_tests(scheme: "MiApp")
    increment_build_number
    build_app(scheme: "MiApp")
    upload_to_testflight
  end
end`, 'Fastfile', 'plain'),
      Q('¿Qué orden tiene un flujo sano de entrega?', ['Subir → Compilar → Probar', 'Compilar → Probar → Distribuir a testers → Publicar', 'Publicar → Probar', 'Probar solo en producción'], 1, 'Cada paso es una compuerta de calidad antes del siguiente.'),
      TIP('🎉 Si llegaste hasta aquí: dominas desde `let` hasta VIPER, MMVC, Clean y CI/CD. ¡Ahora construye tu propia app!'),
    ], 0),
  ],
};

export default world;
