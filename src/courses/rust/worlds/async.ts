import type { World } from '../../../types';
import { A, BUG, CHK, L, Q, T, W, WARN } from '../../helpers';

const w: World = {
  id: 'rs-async', emoji: '⚡', color: '#a78bfa', level: 'Avanzado',
  title: 'Async y concurrencia',
  desc: 'Tokio, tareas concurrentes, cancelación y resiliencia en servicios.',
  lessons: [
    L('tokio-basico', 'Runtime Tokio y async fn', [
      T('Con Tokio puedes correr I/O concurrente sin bloquear hilos por petición.'),
      W('async'),
      Q('¿Qué hace `#[tokio::main]`?', ['Convierte función en macro de logging', 'Inicializa runtime async y ejecuta main', 'Optimiza SQL', 'Evita await'], 1, 'Es el punto de entrada para el runtime Tokio.'),
      WARN('No hagas trabajo CPU pesado en tareas async sin `spawn_blocking`.'),
    ]),
    L('join', 'join!, try_join! y manejo de fallos', [
      T('`join!` espera todo; `try_join!` corta si una tarea falla.'),
      W('taskgroup'),
      BUG('¿Qué línea hace que un fallo tumbe la app?', 'let a = task_a().await.unwrap();\nlet b = task_b().await.unwrap();\nprintln!("{a} {b}");', [1, 2], '`unwrap()` en producción convierte errores recuperables en panic.'),
      Q('¿Cuándo prefieres `try_join!`?', ['Cuando solo importa el resultado parcial', 'Cuando quieres abortar rápido ante primer error', 'Nunca', 'Solo en tests'], 1, 'Falla temprano y evita trabajo inútil.'),
    ]),
    L('backoff', 'Retries, backoff y jitter', [
      T('Los retries sin backoff pueden saturar todavía más un servicio degradado.'),
      W('backoff'),
      Q('¿Qué aporta el jitter?', ['Hace el código más corto', 'Distribuye reintentos y evita picos sincronizados', 'Elimina necesidad de logs', 'Garantiza éxito'], 1, 'Jitter rompe el efecto estampida de clientes.'),
      CHK('Checklist de resiliencia para llamadas externas.', ['Timeout explícito por operación', 'Retries solo para errores reintentables', 'Backoff exponencial con jitter', 'Límite máximo de intentos y métricas']),
    ]),
    L('arquitectura-async', 'Flujo async en backend', [
      T('Visualiza cómo pasan datos y errores entre API, tareas, caché y DB.'),
      A('async-service'),
      W('cache'),
      Q('¿Qué patrón usa caché y DB sin romper consistencia?', ['Solo red, jamás caché', 'Cache-aside con invalidación o TTL claros', 'Escrituras sin persistencia', 'Retry infinito'], 1, 'Combina latencia baja con fuente durable.'),
    ]),
  ],
};

export default w;
