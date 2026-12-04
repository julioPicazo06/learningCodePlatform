import type { World } from '../../../types';
import { C, F, L, M, O, Q, T, TIP, WARN } from '../../helpers';

const w: World = {
  id: 'rs-fundamentos', emoji: '🌱', color: '#34d399', level: 'Básico',
  title: 'Fundamentos de Rust',
  desc: 'Variables, mutabilidad, funciones y control de flujo sin pelear con el compilador.',
  lessons: [
    L('let-mut', 'let, mut y shadowing', [
      T('Rust es inmutable por defecto: usas `let` para valores fijos y `let mut` para cambios explícitos.'),
      C('fn main() {\n    let x = 5;\n    let mut y = 10;\n    y += 2;\n    let y = y * 2;\n    println!("{x} {y}");\n}', 'main.rs', 'rust'),
      Q('¿Qué describe mejor el último `let y = y * 2`?', ['Es mutación del mismo binding', 'Es shadowing: nuevo binding con mismo nombre', 'No compila por redeclaración', 'Convierte y en global'], 1, 'Shadowing crea un nuevo binding y puede cambiar tipo o valor sin `mut`.'),
      F('Completa un contador mutable.', 'fn main() {\n    let [[mut]] total = 0;\n    total += [[1]];\n    println!("{total}");\n}', ['var', '++', 'const']),
    ]),
    L('control', 'if, match y bucles', [
      T('`match` en Rust es exhaustivo: debes cubrir todos los casos posibles.'),
      O('Ordena el flujo para imprimir de 1 a 3.', ['fn main() {', '    for n in 1..=3 {', '        println!("{n}");', '    }', '}']),
      M('Relaciona la estructura con su uso.', [['if', 'Condición booleana simple'], ['match', 'Selección exhaustiva por patrones'], ['loop', 'Bucle manual con break']]),
      Q('¿Qué pasa si un `match` omite un caso?', ['Compila con warning', 'El compilador rechaza por no exhaustivo', 'Panic en runtime', 'Solo falla en release'], 1, 'Rust protege esta clase de errores en compilación.'),
    ]),
    L('funciones', 'Funciones y retorno', [
      T('La última expresión sin `;` se devuelve automáticamente.'),
      C('fn suma(a: i32, b: i32) -> i32 {\n    a + b\n}', 'lib.rs', 'rust'),
      Q('¿Cuál es válida para devolver un valor?', ['`return a + b;` y también `a + b` como última expresión', 'Solo con return explícito', 'Solo sin anotación de tipo', 'Ninguna: Rust no retorna'], 0, 'Ambas son válidas; estilo idiomático favorece la última expresión.'),
      WARN('Evita funciones gigantes. Divide por responsabilidad y deja nombres explícitos.'),
    ]),
    L('errores', 'Result y manejo básico de errores', [
      T('En Rust los errores recuperables se modelan con `Result<T, E>`.'),
      C('fn parsear(s: &str) -> Result<i32, std::num::ParseIntError> {\n    s.parse::<i32>()\n}', 'parse.rs', 'rust'),
      Q('¿Qué hace `?` dentro de una función que retorna `Result`?', ['Ignora el error y sigue', 'Propaga el error al llamador', 'Convierte todo a panic', 'Hace retry automático'], 1, '`?` simplifica propagación temprana de errores.'),
      F('Completa una propagación con `?`.', 'fn leer() -> Result<String, std::io::Error> {\n    let s = std::fs::read_to_string("cfg.toml")[[?]];\n    Ok([[s]])\n}', ['unwrap()', 'panic!']),
      TIP('Piensa en `Result` como contrato: el tipo describe qué puede salir bien y qué puede fallar.'),
    ]),
  ],
};

export default w;
