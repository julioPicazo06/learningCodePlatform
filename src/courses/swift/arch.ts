import type { ArchDiagram, ArchEdge, ArchNode } from '../../types';

// Diagramas de arquitectura. Coordenadas x,y en % del escenario.
export const N = (id: string, l: string, e: string, x: number, y: number, c: string, role: string, does: string[], never: string[], extra: Partial<ArchNode> = {}): ArchNode => ({ id, l, e, x, y, c, role, does, never, ...extra });
export const E = (from: string, to: string, l: string, desc: string, dash?: boolean): ArchEdge => ({ from, to, l, desc, dash });

export const archDiagrams: Record<string, ArchDiagram> = {

  mvc: {
    title: 'MVC · Model – View – Controller',
    intro: 'Escenario: el usuario toca "Agregar tarea".',
    end: 'La View queda actualizada. El ciclo se repite en la siguiente interacción.',
    nodes: [
      N('c', 'Controller', '🎛️', 50, 18, '#ff9a3d', 'El intermediario. Conecta View y Model.', ['Recibe acciones de la View (`@IBAction`, delegates)', 'Actualiza el Model', 'Refresca la View con los datos'], ['Dibujar UI directamente con lógica visual', 'Contener toda la lógica de negocio (Massive VC)'], { file: 'TareasViewController.swift', code: 'final class TareasViewController: UIViewController {\n    var tareas: [Tarea] = []\n}' }),
      N('v', 'View', '🖼️', 14, 80, '#ff7ab2', 'Lo que ve el usuario: vistas, celdas, botones.', ['Mostrar información', 'Avisar de interacciones'], ['Conocer al Model', 'Tomar decisiones de negocio']),
      N('m', 'Model', '📦', 86, 80, '#3ddc97', 'Los datos y las reglas del dominio.', ['Guardar estado', 'Validar reglas de negocio', 'Persistencia'], ['Conocer la View', 'Importar UIKit'], { file: 'Tarea.swift', code: 'struct Tarea { var titulo: String; var hecha: Bool }' }),
    ],
    edges: [
      E('v', 'c', 'acción', 'La **View** informa al Controller del toque (target-action / delegate).'),
      E('c', 'm', 'actualiza', 'El **Controller** agrega la tarea al **Model**.'),
      E('m', 'c', 'notifica', 'El **Model** avisa del cambio (KVO, NotificationCenter, callback) o el Controller lee el resultado.', true),
      E('c', 'v', 'refresca', 'El **Controller** actualiza la **View** (`tabla.reloadData()`).'),
    ],
  },

  mvvm: {
    title: 'MVVM · Model – View – ViewModel',
    intro: 'Escenario: la pantalla aparece y debe cargar tareas.',
    end: 'Con el binding, la View se redibuja sola cada vez que el estado cambia.',
    nodes: [
      N('v', 'View', '🖼️', 14, 50, '#ff7ab2', 'SwiftUI/UIKit. Observa el ViewModel.', ['Mostrar el estado del ViewModel', 'Enviar eventos (`vm.cargar()`)'], ['Llamar a la red', 'Formatear datos complejos']),
      N('vm', 'ViewModel', '🧠', 50, 50, '#a37bff', 'Estado de presentación + lógica de la pantalla.', ['Exponer estado observable (`@Published`, `@Observable`)', 'Pedir datos a servicios', 'Transformar Model → texto/estado de UI'], ['Importar SwiftUI/UIKit', 'Conocer a la View concreta'], { file: 'TareasViewModel.swift', code: '@Observable final class TareasViewModel {\n    private(set) var tareas: [Tarea] = []\n    func cargar() async { /* ... */ }\n}' }),
      N('m', 'Model', '📦', 86, 50, '#3ddc97', 'Datos y servicios del dominio.', ['Entidades', 'Repositorios/servicios'], ['Saber de la UI']),
    ],
    edges: [
      E('v', 'vm', 'evento', 'La **View** llama `vm.cargar()` (onAppear / `.task`).'),
      E('vm', 'm', 'pide datos', 'El **ViewModel** pide las tareas al servicio/repositorio.'),
      E('m', 'vm', 'datos', 'El **Model** devuelve las tareas.'),
      E('vm', 'v', 'binding', 'El **ViewModel** actualiza su estado observable y la **View** se redibuja automáticamente.', true),
    ],
  },

  mmvc: {
    title: 'MMVC · Model – ModelView – View – Controller',
    intro: 'Escenario: el usuario toca "completar tarea".',
    end: 'La View jamás habló con el Model ni con el servicio: todo pasó por el Controller.',
    note: '💡 MMVC = MVVM con un **Controller explícito** que orquesta. El ModelView queda pequeño y sin dependencias.',
    nodes: [
      N('v', 'View', '🖼️', 12, 50, '#ff7ab2', 'Pinta ModelViews y reporta eventos.', ['Renderizar `TareaItemModelView`', 'Enviar eventos al Controller'], ['Contener lógica', 'Hablar con servicios o con el Model']),
      N('c', 'Controller', '🎛️', 42, 50, '#ff9a3d', 'Orquesta todo: eventos, servicios, estado y navegación.', ['Recibir eventos de la View', 'Llamar repositorios / servicios', 'Actualizar el Model', 'Generar los ModelViews', 'Decidir navegación'], ['Importar vistas concretas (SwiftUI/UIKit) para dibujar', 'Formatear textos de UI (eso es del ModelView)'], { file: 'TareasController.swift', code: '@Observable final class TareasController {\n    private(set) var items: [TareaItemModelView] = []\n    func alternar(_ id: UUID) { /* ... */ }\n}' }),
      N('mv', 'ModelView', '🪞', 72, 22, '#a37bff', 'Adapta el Model a lo que la View necesita mostrar.', ['Textos formateados', 'Nombre de icono / color', 'Estado de presentación'], ['Llamadas de red', 'Importar UIKit/SwiftUI', 'Lógica de orquestación'], { file: 'TareaItemModelView.swift', code: 'struct TareaItemModelView: Identifiable {\n    let id: UUID\n    let titulo: String\n    let icono: String\n}' }),
      N('m', 'Model', '📦', 72, 80, '#3ddc97', 'Datos puros del dominio (+ repositorio).', ['Representar entidades', 'Reglas de negocio simples'], ['Saber de ModelView o View'], { file: 'Tarea.swift', code: 'struct Tarea { let id: UUID; var titulo: String; var hecha: Bool }' }),
    ],
    edges: [
      E('v', 'c', 'evento', 'La **View** avisa: "el usuario tocó la tarea X".'),
      E('c', 'm', 'actualiza', 'El **Controller** cambia el **Model** (`hecha.toggle()`) y/o persiste vía repositorio.'),
      E('m', 'c', 'datos', 'El **Model** actualizado vuelve al Controller.', true),
      E('c', 'mv', 'construye', 'El **Controller** genera los **ModelViews** a partir del Model.'),
      E('mv', 'v', 'se pinta', 'La **View** observa/recibe los ModelViews y se redibuja.', true),
    ],
  },

  mvp: {
    title: 'MVP · Model – View – Presenter',
    intro: 'Escenario: la pantalla carga y debe mostrar una lista.',
    end: 'La View es tan pasiva que en tests se sustituye por una falsa.',
    nodes: [
      N('v', 'View', '🖼️', 14, 50, '#ff7ab2', 'ViewController pasivo que implementa un protocolo.', ['Implementar `TareasView` (mostrar, error)', 'Reenviar eventos al Presenter'], ['Tomar decisiones', 'Hablar con el Model']),
      N('p', 'Presenter', '🎤', 50, 50, '#ff9a3d', 'Cerebro de la pantalla. Habla con View (protocolo) y Model.', ['Reaccionar a eventos', 'Pedir datos al Model', 'Ordenar a la View qué mostrar'], ['Importar UIKit', 'Retener fuerte a la View'], { file: 'TareasPresenter.swift', code: 'weak var view: TareasView?\nfunc viewDidLoad() { /* ... */ }' }),
      N('m', 'Model', '📦', 86, 50, '#3ddc97', 'Datos y servicios.', ['Entidades', 'Servicios de red/BD'], ['Conocer Presenter o View']),
    ],
    edges: [
      E('v', 'p', 'evento', '`viewDidLoad()` avisa al **Presenter**.'),
      E('p', 'm', 'solicita', 'El **Presenter** pide los datos al **Model**/servicio.'),
      E('m', 'p', 'resultado', 'El **Model** devuelve datos o error.', true),
      E('p', 'v', 'mostrar()', 'El **Presenter** llama `view?.mostrar(tareas:)` (vía protocolo).'),
    ],
  },

  viper: {
    title: 'VIPER · View – Interactor – Presenter – Entity – Router',
    intro: 'Escenario: el usuario toca "Iniciar sesión".',
    end: 'Cada pieza hizo una sola cosa: ese es el espíritu de VIPER.',
    nodes: [
      N('v', 'View', '🖼️', 11, 50, '#ff7ab2', 'Pantalla pasiva.', ['Mostrar lo que el Presenter indique', 'Reenviar eventos'], ['Lógica de negocio', 'Navegar']),
      N('p', 'Presenter', '🎤', 37, 50, '#ff9a3d', 'Coordina: View ↔ Interactor ↔ Router.', ['Recibir eventos', 'Pedir casos de uso', 'Formatear para la View', 'Pedir navegación al Router'], ['Importar UIKit', 'Acceder a red/BD directamente']),
      N('i', 'Interactor', '⚙️', 63, 50, '#a37bff', 'Casos de uso y reglas de negocio.', ['Validar y ejecutar lógica', 'Usar servicios/repositorios', 'Devolver resultado al Presenter'], ['Conocer View o UIKit', 'Navegar']),
      N('e', 'Entity', '📦', 89, 50, '#3ddc97', 'Modelos de datos simples.', ['Representar datos'], ['Contener lógica de presentación']),
      N('r', 'Router', '🧭', 37, 86, '#2ed3e6', 'Navegación y ensamblado del módulo.', ['Crear el módulo destino', 'Presentar/empujar pantallas'], ['Lógica de negocio']),
    ],
    edges: [
      E('v', 'p', 'tap login', 'La **View** informa al **Presenter**: "el usuario tocó Login".'),
      E('p', 'i', 'autenticar()', 'El **Presenter** pide al **Interactor** ejecutar el caso de uso.'),
      E('i', 'e', 'usa', 'El **Interactor** trabaja con **Entities** (y servicios de red/BD).'),
      E('i', 'p', 'resultado', 'El **Interactor** devuelve éxito o error al **Presenter**.', true),
      E('p', 'v', 'mostrar error', 'Si falla, el **Presenter** manda a la **View** mostrar el error.'),
      E('p', 'r', 'irAHome()', 'Si funciona, el **Presenter** pide al **Router** navegar.'),
    ],
  },

  clean: {
    title: 'Clean Architecture · La regla de la dependencia',
    intro: 'Escenario: la pantalla pide los datos de un usuario. Las flechas de dependencia apuntan hacia el Dominio.',
    end: 'El Dominio nunca supo nada de la API ni de la UI.',
    nodes: [
      N('ui', 'Presentation', '🖼️', 12, 50, '#ff7ab2', 'UI + ViewModel/Controller/Presenter (lo que prefieras).', ['Mostrar datos', 'Invocar casos de uso'], ['Llamar a la API directamente'], { sub: 'View + VM' }),
      N('uc', 'UseCase', '⚙️', 37, 50, '#a37bff', 'Un caso de uso = una acción del negocio.', ['Orquestar reglas de negocio', 'Depender del protocolo de repositorio'], ['Importar UIKit/SwiftUI', 'Conocer URLSession o BD'], { sub: 'Domain' }),
      N('rp', 'Repository', '📜', 63, 50, '#3ddc97', 'Protocolo (contrato) definido en el Dominio.', ['Declarar qué datos necesita el dominio'], ['Tener implementación concreta aquí'], { sub: 'Domain · protocolo' }),
      N('ri', 'RepoImpl', '🔌', 88, 28, '#ff9a3d', 'Implementa el protocolo con API/BD reales.', ['Mapear DTO ↔ Entity', 'Decidir caché vs red'], ['Contener reglas de negocio'], { sub: 'Data' }),
      N('api', 'API / BD', '🌐', 88, 78, '#2ed3e6', 'Fuentes de datos externas.', ['Responder HTTP / SQL'], ['—'], { sub: 'Data' }),
    ],
    edges: [
      E('ui', 'uc', 'ejecutar()', 'La **UI** invoca el **UseCase**.'),
      E('uc', 'rp', 'obtener()', 'El **UseCase** pide datos al **protocolo** del repositorio.'),
      E('ri', 'rp', 'implementa', '**RepoImpl** (capa Data) implementa el protocolo: la dependencia apunta hacia el Dominio.', true),
      E('ri', 'api', 'HTTP/SQL', '**RepoImpl** consulta la API o la base de datos y mapea DTO → Entity.'),
    ],
  },

  tca: {
    title: 'Redux / TCA · Flujo unidireccional',
    intro: 'Escenario: el usuario pulsa "Cargar número".',
    end: 'Estado → UI → Acción → Reducer → Estado. Siempre en un solo sentido.',
    nodes: [
      N('v', 'View', '🖼️', 11, 50, '#ff7ab2', 'Dibuja el State y envía Actions.', ['Renderizar el estado', '`store.send(.cargar)`'], ['Mutar el estado directamente']),
      N('s', 'Store', '🗄️', 40, 50, '#ff9a3d', 'Guarda el State y coordina el flujo.', ['Mantener la única fuente de verdad', 'Recibir Actions', 'Ejecutar Effects'], ['Contener lógica (eso es del Reducer)']),
      N('r', 'Reducer', '🧮', 72, 20, '#a37bff', 'Función pura: (State, Action) → nuevo State + Effect.', ['Calcular el siguiente estado', 'Devolver efectos a ejecutar'], ['Hacer red/IO directamente', 'Tener efectos secundarios']),
      N('ef', 'Effect', '🛰️', 72, 82, '#2ed3e6', 'Trabajo asíncrono: red, timers, BD.', ['Ejecutar trabajo asíncrono', 'Devolver una nueva Action'], ['Mutar el estado']),
    ],
    edges: [
      E('v', 's', 'send(Action)', 'La **View** envía una acción al **Store**.'),
      E('s', 'r', '(State, Action)', 'El **Store** pasa estado y acción al **Reducer**.'),
      E('r', 'ef', 'Effect', 'El **Reducer** devuelve un **Effect** (la petición de red).'),
      E('ef', 's', 'nueva Action', 'Al terminar, el **Effect** devuelve una nueva acción (`.cargaTerminada`).', true),
      E('s', 'v', 'nuevo State', 'El **Store** publica el nuevo estado y la **View** se redibuja.'),
    ],
  },
};

archDiagrams.coordinator = {
  title: 'Coordinator · quién decide la navegación',
  intro: 'Escenario: en la lista de productos el usuario toca un producto.',
  end: 'El ViewController no sabe qué pantalla viene después: eso desacopla y permite reutilizar pantallas.',
  nodes: [
    N('v', 'ListaVC', '📋', 14, 50, '#ff7ab2', 'Pantalla de lista. No conoce a la pantalla siguiente.', ['Mostrar productos', 'Avisar "se seleccionó X" (delegate/closure)'], ['Crear o presentar otros ViewControllers', 'Conocer la navegación global'], { file: 'ListaViewController.swift', code: 'protocol ListaDelegate: AnyObject {\n    func lista(_ vc: ListaViewController, didSelect p: Producto)\n}' }),
    N('c', 'Coordinator', '🧭', 50, 50, '#2ed3e6', 'Dueño del flujo de navegación.', ['Crear ViewControllers e inyectar dependencias', 'Decidir y ejecutar push/present', 'Manejar el flujo completo (login → home)'], ['Contener lógica de UI', 'Contener lógica de negocio'], { file: 'ProductosCoordinator.swift', code: 'final class ProductosCoordinator {\n    let nav: UINavigationController\n    func mostrarDetalle(_ p: Producto) {\n        let vc = DetalleViewController(producto: p)\n        nav.pushViewController(vc, animated: true)\n    }\n}' }),
    N('n', 'Navigation', '🗂️', 86, 50, '#a37bff', 'UINavigationController / NavigationStack.', ['Mantener la pila de pantallas'], ['Decidir el flujo']),
    N('d', 'DetalleVC', '🔎', 50, 86, '#ff9a3d', 'Pantalla destino, creada por el Coordinator.', ['Recibir sus dependencias por init'], ['Saber desde dónde se abrió']),
  ],
  edges: [
    E('v', 'c', 'didSelect', 'La **ListaVC** avisa al Coordinator (delegate o closure) de la selección.'),
    E('c', 'd', 'crea + inyecta', 'El **Coordinator** crea el **DetalleVC** inyectándole el producto.'),
    E('c', 'n', 'push', 'El **Coordinator** hace `push` en la navegación.'),
  ],
};

archDiagrams.cleanmmvc = {
  title: 'Clean + MMVC por feature · cómo encajan',
  intro: 'Escenario: la pantalla pide el perfil de usuario. Mira por qué capa pasa cada dato.',
  end: 'Presentation (MMVC) → Domain (UseCase) → Data (Repo + API). Las dependencias solo apuntan hacia el Dominio.',
  note: '💡 MMVC vive en la capa de <b>Presentation</b>; Clean organiza lo demás.',
  nodes: [
    N('v', 'View', '🖼️', 9, 22, '#ff7ab2', 'Capa Presentation.', ['Pintar ModelViews'], ['Lógica'], { sub: 'Presentation' }),
    N('c', 'Controller', '🎛️', 9, 78, '#ff9a3d', 'Orquesta la pantalla y llama a UseCases.', ['Recibir eventos', 'Invocar UseCases', 'Construir ModelViews'], ['Llamar a la API directamente'], { sub: 'Presentation' }),
    N('uc', 'UseCase', '⚙️', 37, 50, '#a37bff', 'Regla de negocio de una acción.', ['Orquestar entidades y repositorios'], ['Importar UIKit/SwiftUI/URLSession'], { sub: 'Domain' }),
    N('rp', 'Repo (protocolo)', '📜', 64, 50, '#3ddc97', 'Contrato definido en el Dominio.', ['Declarar qué datos necesita el dominio'], ['Contener implementación'], { sub: 'Domain' }),
    N('ri', 'RepoImpl', '🔌', 91, 22, '#ff8a5c', 'Implementa el contrato.', ['Mapear DTO → Entity', 'Decidir caché/red'], ['Reglas de negocio'], { sub: 'Data' }),
    N('api', 'API / BD', '🌐', 91, 78, '#2ed3e6', 'Fuentes externas.', ['Responder HTTP/SQL'], ['—'], { sub: 'Data' }),
  ],
  edges: [
    E('v', 'c', 'evento', 'La **View** reporta el evento al **Controller**.'),
    E('c', 'uc', 'ejecutar()', 'El **Controller** invoca el **UseCase**.'),
    E('uc', 'rp', 'obtener()', 'El **UseCase** pide datos al **protocolo** del repositorio.'),
    E('ri', 'rp', 'implementa', 'El **RepoImpl** (Data) implementa ese protocolo: la dependencia apunta al Dominio.', true),
    E('ri', 'api', 'HTTP', 'El **RepoImpl** consulta API/BD y mapea DTO → Entity.'),
    E('c', 'v', 'ModelViews', 'Con el resultado, el **Controller** genera **ModelViews** y la **View** se redibuja.', true),
  ],
};
