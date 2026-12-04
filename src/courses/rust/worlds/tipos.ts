import type { World } from '../../../types';
import { BUG, C, CMP, L, Q, SORT, T, W } from '../../helpers';

const w: World = {
  id: 'rs-tipos', emoji: '🧩', color: '#38bdf8', level: 'Intermedio',
  title: 'Tipos, structs y enums',
  desc: 'Modela dominio con tipos expresivos y evita estados inválidos.',
  lessons: [
    L('structs', 'Structs y métodos con impl', [
      T('`struct` agrupa datos y `impl` define comportamiento.'),
      C('struct User {\n    id: u64,\n    active: bool,\n}\n\nimpl User {\n    fn deactivate(&mut self) { self.active = false; }\n}', 'user.rs', 'rust'),
      Q('¿Por qué `deactivate` recibe `&mut self`?', ['Porque modifica el estado interno', 'Porque es más rápido que self', 'Porque evita borrow checker', 'No es necesario, podría ser &self'], 0, 'Mutar campos requiere préstamo mutable.'),
      CMP('¿Qué versión expresa mejor una creación segura?', 'let u = User { id, active: true };', 'let mut active = true; let u = User { id, active };', 'a', 'La primera es directa y evita ruido accidental.'),
    ]),
    L('enums', 'Enums y pattern matching', [
      T('`enum` permite variantes cerradas con datos específicos por caso.'),
      C('enum Estado {\n    Idle,\n    Loading,\n    Error(String),\n}', 'estado.rs', 'rust'),
      SORT('Clasifica ejemplos por categoría de enum.', ['Variantes sin datos', 'Variantes con datos'], [['Idle', 0], ['Loading', 0], ['Error(String)', 1], ['Some(T)', 1]]),
      Q('¿Ventaja principal frente a strings mágicos?', ['Más memoria', 'Exhaustividad y seguridad de tipos', 'Menos compilación', 'Permite null'], 1, 'El compilador te obliga a cubrir todos los casos válidos.'),
    ]),
    L('option', 'Option y null safety', [
      T('Rust no tiene `null` en referencias seguras; usa `Option<T>`.'),
      W('optional'),
      Q('¿Qué expresa `Option<T>`?', ['Puede faltar valor de forma explícita', 'Es un puntero nulo', 'Es solo para async', 'Es igual a Result'], 0, 'La ausencia es parte del tipo, no un caso oculto.'),
      BUG('¿Dónde está el bug de seguridad?', 'fn saludo(nombre: Option<&str>) {\n    let n = nombre.unwrap();\n    println!("Hola {n}");\n}\n', 2, '`unwrap()` puede panic si llega `None`; usa `if let` o `unwrap_or`.'),
    ]),
    L('colecciones', 'Vec, HashMap e iteradores', [
      T('Los iteradores permiten transformar datos sin bucles imperativos verbosos.'),
      C('let xs = vec![1,2,3,4];\nlet pares: Vec<i32> = xs.into_iter().filter(|n| n % 2 == 0).collect();', 'iter.rs', 'rust'),
      Q('¿Qué hace `collect()` aquí?', ['Convierte el iterador en Vec', 'Ordena datos', 'Clona todo siempre', 'Hace lazy forever'], 0, 'Materializa el resultado final en el tipo esperado.'),
      CMP('¿Qué opción evita mutación accidental?', 'let pares: Vec<_> = xs.iter().copied().filter(|n| n % 2 == 0).collect();', 'let mut pares = vec![]; for n in xs { if n % 2 == 0 { pares.push(n) } }', 'a', 'La versión con iteradores es más declarativa y reduce estados intermedios.'),
    ]),
  ],
};

export default w;
