import type { Block, Lesson } from '../types';

/**
 * Tag para escribir código sin escapar `\` (p. ej. `\(x)` de Swift o `\n`).
 * En un template literal de JS `${` y el acento grave ` no se pueden escribir tal cual, por eso:
 *   ¤{x}  →  ${x}      (Kotlin / TypeScript string templates)
 *   ‵     →  `         (backtick de template strings de TS)
 */
export const S = (strings: TemplateStringsArray, ...vals: unknown[]): string =>
  String.raw(strings, ...vals).replaceAll('¤', '$').replaceAll('‵', '`');

const trim = (c: string) => c.replace(/^\n/, '').replace(/\s+$/, '');
type Lang = NonNullable<Extract<Block, { t: 'code' }>['lang']>;

export const T = (h: string): Block => ({ t: 'text', h });
export const TIP = (h: string): Block => ({ t: 'tip', h });
export const WARN = (h: string): Block => ({ t: 'warn', h });
export const C = (code: string, title?: string, lang?: Lang): Block => ({ t: 'code', code: trim(code), title, lang });
export const Q = (q: string, opts: string[], ans: number, why?: string, code?: string): Block => ({ t: 'quiz', q, opts, ans, why, code: code ? trim(code) : undefined });
/** Fill: marca los huecos con [[respuesta]]. `extra` = distractores. */
export const F = (prompt: string, code: string, extra: string[] = []): Block => ({ t: 'fill', prompt, code: trim(code), extra });
export const O = (prompt: string, lines: string[], code = true): Block => ({ t: 'order', prompt, lines, code });
export const M = (prompt: string, pairs: [string, string][]): Block => ({ t: 'match', prompt, pairs });
export const A = (id: string): Block => ({ t: 'arch', id });
export const W = (name: string): Block => ({ t: 'widget', name });
/** line: nº de línea (1-based) o array de líneas aceptadas */
export const BUG = (q: string, code: string, line: number | number[], why: string): Block => ({ t: 'bug', q, code: trim(code), line, why });
/** items: [texto, índice del bucket correcto] */
export const SORT = (prompt: string, buckets: string[], items: [string, number][]): Block => ({ t: 'sort', prompt, buckets, items });
export const CMP = (prompt: string, a: string, b: string, ans: 'a' | 'b', why: string): Block => ({ t: 'cmp', prompt, a: trim(a), b: trim(b), ans, why });
export const CHK = (prompt: string, items: string[]): Block => ({ t: 'chk', prompt, items });
export const L = (id: string, title: string, blocks: Block[], _legacyXp?: number): Lesson => ({ id, title, blocks });
