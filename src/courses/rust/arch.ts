import type { ArchDiagram, ArchEdge, ArchNode } from '../../types';

const N = (
  id: string,
  l: string,
  e: string,
  x: number,
  y: number,
  c: string,
  role: string,
  does: string[],
  never: string[],
  extra: Partial<ArchNode> = {},
): ArchNode => ({ id, l, e, x, y, c, role, does, never, ...extra });

const E = (from: string, to: string, l: string, desc: string, dash?: boolean): ArchEdge => ({ from, to, l, desc, dash });

export const archDiagrams: Record<string, ArchDiagram> = {
  'ownership-flow': {
    title: 'Ownership y borrowing en una petición HTTP',
    intro: 'Escenario: llega una request, validas datos y guardas en base local.',
    end: 'Los préstamos viven lo justo y no hay copias innecesarias.',
    nodes: [
      N('handler', 'Handler', '🧭', 14, 50, '#ff7ab2', 'Punto de entrada del endpoint.', ['Recibir payload y delegar', 'Convertir errores a respuesta HTTP'], ['Abrir conexiones globales mutables', 'Hacer lógica de dominio extensa']),
      N('dto', 'DTO parseado', '📦', 40, 24, '#a97bff', 'Estructura de entrada deserializada.', ['Contener datos validados', 'Moverse hacia dominio sin copias extra'], ['Conocer DB o HTTP']),
      N('svc', 'Service', '⚙️', 48, 50, '#3ddc97', 'Reglas de negocio en funciones puras o casi puras.', ['Tomar `&Repo` y datos de entrada', 'Devolver `Result<T, E>`'], ['Retener referencias más allá de su vida útil']),
      N('repo', 'Repository', '💾', 82, 50, '#2ed3e6', 'Acceso a persistencia.', ['Recibir `&Pool`', 'Mapear filas a modelos'], ['Conocer detalles de routing']),
      N('resp', 'Response', '✅', 82, 78, '#ff9a3d', 'Respuesta serializada al cliente.', ['Exponer datos mínimos', 'No filtrar detalles internos'], ['Exponer errores internos crudos']),
    ],
    edges: [
      E('handler', 'dto', '1. parse', 'El handler parsea JSON a un DTO tipado.'),
      E('dto', 'svc', '2. move', 'El DTO se mueve al service, evitando copias.'),
      E('svc', 'repo', '3. borrow', 'Service presta dependencias como `&Repo`.'),
      E('repo', 'svc', '4. Result', 'Repo devuelve `Result<Model, RepoError>`.', true),
      E('svc', 'resp', '5. map', 'Service/handler mapean a respuesta HTTP segura.'),
    ],
  },
  'async-service': {
    title: 'Servicio async con Tokio',
    intro: 'Escenario: varias consultas concurrentes para construir un dashboard.',
    end: 'La concurrencia está estructurada y los errores se propagan con contexto.',
    nodes: [
      N('api', 'API', '🌐', 14, 50, '#ff7ab2', 'Endpoint que coordina tareas asíncronas.', ['Lanzar subtareas necesarias', 'Cancelar todo si una tarea falla'], ['Bloquear el runtime con trabajo CPU intenso']),
      N('tasks', 'Tokio tasks', '🧵', 40, 50, '#a97bff', 'Futuras concurrentes.', ['Usar `join!` o `try_join!`', 'Compartir estado inmutable por referencia'], ['Crear estado mutable compartido sin sincronización']),
      N('cache', 'Cache', '⚡', 70, 24, '#3ddc97', 'Lectura rápida para respuestas repetidas.', ['Responder en caliente', 'Expirar datos por TTL'], ['Guardar datos sin clave estable']),
      N('db', 'DB', '💾', 70, 78, '#2ed3e6', 'Persistencia durable.', ['Guardar snapshot final', 'Cerrar conexiones correctamente'], ['Hacer retries infinitos sin backoff']),
    ],
    edges: [
      E('api', 'tasks', '1. spawn', 'El endpoint lanza tareas independientes.'),
      E('tasks', 'cache', '2. read-through', 'Consulta caché y decide si ir a DB.'),
      E('tasks', 'db', '3. fallback', 'Si no hay caché válida, consulta DB.'),
      E('db', 'tasks', '4. rows', 'DB retorna filas y errores tipados.', true),
      E('tasks', 'api', '5. merge', 'Se combinan resultados y se responde.'),
    ],
  },
  'clean-rust': {
    title: 'Clean en Rust: Handler -> UseCase -> Repository',
    intro: 'Escenario: crear una tarea sin acoplar HTTP con SQL.',
    end: 'Dependencias apuntan al dominio; infraestructura implementa contratos.',
    nodes: [
      N('h', 'Handler', '🖼️', 12, 50, '#ff7ab2', 'Capa de transporte (Axum/Actix).', ['Traducir request/response', 'Llamar casos de uso'], ['Importar SQL directamente']),
      N('u', 'UseCase', '🧠', 38, 50, '#a97bff', 'Regla de negocio principal.', ['Validar invariantes', 'Depender de trait de repositorio'], ['Conocer framework web']),
      N('t', 'Repo trait', '📜', 63, 50, '#3ddc97', 'Contrato del dominio.', ['Definir operaciones del negocio', 'Permitir dobles en tests'], ['Incluir detalles de driver']),
      N('i', 'Repo impl', '🔌', 86, 30, '#2ed3e6', 'Implementación SQL concreta.', ['Usar sqlx/diesel', 'Mapear errores de infraestructura'], ['Filtrar errores de dominio']),
      N('x', 'External', '🗄️', 86, 72, '#ff9a3d', 'DB, colas o servicios externos.', ['Persistir y recuperar datos', 'Aplicar límites de conexión'], ['Saber de rutas HTTP']),
    ],
    edges: [
      E('h', 'u', '1. invoke', 'Handler invoca caso de uso con input validado.'),
      E('u', 't', '2. contract', 'UseCase usa trait del repositorio.'),
      E('i', 't', '3. implementa', 'Infraestructura implementa el trait.', true),
      E('i', 'x', '4. io', 'Repo impl habla con DB/externos.'),
      E('x', 'i', '5. data', 'Vuelven datos y errores técnicos.', true),
    ],
  },
};
