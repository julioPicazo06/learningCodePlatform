import type { World } from '../../../types';
import { A, BUG, CHK, CMP, L, Q, T, W } from '../../helpers';

const w: World = {
  id: 'rs-arquitectura', emoji: '🏗️', color: '#f472b6', level: 'Experto',
  title: 'Arquitectura y producción',
  desc: 'Diseña servicios Rust mantenibles con límites claros y observabilidad.',
  lessons: [
    L('clean-rust', 'Clean en Rust', [
      T('Separa transporte, dominio e infraestructura para evolucionar sin acoplamientos frágiles.'),
      A('clean-rust'),
      Q('¿Quién debe conocer SQL?', ['UseCase', 'Handler', 'Repository implementation', 'DTO de entrada'], 2, 'El SQL pertenece a infraestructura, no al dominio.'),
      CMP('¿Qué contrato es más estable para dominio?', 'trait TaskRepo { fn save(&self, t: Task) -> Result<Task, RepoErr>; }', 'fn save_task(pool: &PgPool, t: Task) -> Result<Task, sqlx::Error>', 'a', 'El trait desacopla dominio de librería concreta.'),
    ]),
    L('ownership-flow', 'Ownership aplicado al request flow', [
      T('Mueve datos donde tenga sentido y presta referencias para dependencias de larga vida.'),
      A('ownership-flow'),
      BUG('¿Qué línea rompe ownership?', 'let dto = parse(req)?;\nlet saved = service.save(dto)?;\nlog::info!("{:?}", dto);\nOk(saved)', 3, '`dto` fue movido en la línea 2; ya no puedes usarlo luego sin clone.'),
      Q('Mejor estrategia para logging sin clones caros:', ['Clonar siempre', 'Loguear campos necesarios antes del move o por referencia', 'No loguear nunca', 'Usar unsafe'], 1, 'Evita copias inútiles y mantiene seguridad.'),
    ]),
    L('modulos', 'Modularización del monorepo', [
      T('Separar crates por responsabilidad acelera compilación y reduce acoplamiento.'),
      W('modules'),
      Q('¿Qué regla evita ciclos de dependencia?', ['Permitir que features se importen entre sí', 'Mantener dependencias dirigidas hacia capas más estables', 'Un solo crate gigante', 'Desactivar tests'], 1, 'La dirección de dependencia debe estar controlada.'),
      CHK('Checklist de crate healthy.', ['API pública mínima y bien documentada', 'Tipos de error consistentes', 'Sin dependencias de infraestructura en dominio', 'Tests de integración en bordes']),
    ]),
    L('release', 'Observabilidad y release seguro', [
      T('Antes de deploy necesitas trazas, métricas y rollback claro.'),
      CHK('Checklist pre-release backend Rust.', ['Tracing con span IDs por request', 'Métricas de latencia, errores y saturación', 'Healthcheck y readiness separados', 'Feature flags para activar rutas nuevas']),
      Q('¿Qué señal te ayuda a detectar degradación temprana?', ['Solo memoria usada', 'Percentiles de latencia y tasa de errores por endpoint', 'Número de commits', 'Tamaño del binario'], 1, 'Los percentiles (p95/p99) muestran cola de latencia real.'),
      BUG('¿Qué línea impide rollback limpio?', 'if cfg!(feature = "new_flow") {\n    run_new();\n}\nrun_new();', 4, 'Se ejecuta la ruta nueva incluso sin feature flag. Debería haber rama alternativa.'),
    ]),
  ],
};

export default w;
