import type { World } from '../../../types';
import { BUG, C, F, L, M, O, Q, T } from '../../helpers';

const w: World = {
  id: 'rs-ownership', emoji: '🦀', color: '#fb923c', level: 'Intermedio+',
  title: 'Ownership, borrowing y lifetimes',
  desc: 'Domina el corazón de Rust para escribir código seguro y eficiente.',
  lessons: [
    L('moves', 'Moves y clones conscientes', [
      T('Asignar un `String` mueve ownership por defecto.'),
      C('let a = String::from("hola");\nlet b = a;\n// println!("{a}"); // error\nprintln!("{b}");', 'move.rs', 'rust'),
      Q('¿Cuándo usar `clone()`?', ['Siempre por seguridad', 'Cuando realmente necesitas dos dueños independientes', 'Nunca', 'Solo en tests'], 1, 'Copiar datos tiene costo; úsalo de forma intencional.'),
      O('Ordena para mover ownership y luego imprimir.', ['fn main() {', '    let s = String::from("ok");', '    consume(s);', '}', 'fn consume(v: String) { println!("{v}"); }']),
    ]),
    L('borrowing', 'Préstamos inmutables y mutables', [
      T('Puedes tener muchos `&T` o un único `&mut T` al mismo tiempo, no ambos.'),
      M('Relaciona regla con ejemplo.', [['`&T` múltiples', 'Lectura concurrente segura'], ['`&mut T` único', 'Mutación exclusiva'], ['No alias mutable', 'Evita data races']]),
      F('Completa firma para mutar por referencia.', 'fn push_ok(v: [[&mut]] Vec<i32>) {\n    v.push([[1]]);\n}', ['&Vec<i32>', '&i32', 'true']),
      Q('¿Qué evita esta regla?', ['Errores de sintaxis', 'Data races y aliasing peligroso', 'Allocations', 'Panics'], 1, 'El compilador fuerza exclusividad de mutación.'),
    ]),
    L('lifetimes', 'Lifetimes en firmas', [
      T('Los lifetimes describen relaciones de validez entre referencias.'),
      C('fn max_ref<' + "a" + '>(a: &' + "a" + ' str, b: &' + "a" + ' str) -> &' + "a" + ' str {\n    if a.len() >= b.len() { a } else { b }\n}', 'life.rs', 'rust'),
      Q('¿Qué significa `' + "a" + '` aquí?', ['Un valor en heap', 'Que retorno vive al menos lo que ambas entradas comparten', 'Un trait', 'Una macro'], 1, 'Conecta la vida del retorno con los parámetros.'),
      BUG('¿Qué línea rompe el lifetime?', 'fn mala<' + "a" + '>() -> &' + "a" + ' str {\n    let s = String::from("x");\n    &s\n}\n', 3, 'Devuelves referencia a dato local que muere al salir de la función.'),
    ]),
    L('slices', 'Slices y vistas de datos', [
      T('`&str` y `&[T]` son vistas prestadas: no poseen datos.'),
      C('fn first_word(s: &str) -> &str {\n    s.split_whitespace().next().unwrap_or("")\n}', 'slice.rs', 'rust'),
      Q('¿Ventaja de devolver `&str` en lugar de `String`?', ['Siempre más rápido sin excepción', 'Evita asignar memoria nueva cuando no hace falta', 'Permite null', 'No necesita borrow checker'], 1, 'Reutiliza buffer existente y evita alloc innecesaria.'),
      O('Ordena para cortar un slice de bytes.', ['let data = vec![10, 20, 30, 40];', 'let mid = &data[1..3];', 'assert_eq!(mid, &[20, 30]);']),
    ]),
  ],
};

export default w;
