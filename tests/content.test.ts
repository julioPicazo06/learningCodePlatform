import { describe, expect, it } from 'vitest';
import { COURSES } from '../src/courses';
import { WIDGET_NAMES } from '../src/courses/widgetNames';
import { REQUIRED } from '../src/types';
import type { Block } from '../src/types';

const LANGS = ['swift', 'kotlin', 'rust', 'ts', 'tsx', 'bash', 'json', 'yaml', 'plain'];
const uniq = (a: string[]) => new Set(a).size === a.length;

function checkBlock(b: Block, where: string, arch: Record<string, unknown>): string[] {
  const e: string[] = [];
  const err = (m: string) => e.push(`${where} [${b.t}]: ${m}`);
  switch (b.t) {
    case 'text': case 'tip': case 'warn':
      if (!b.h.trim()) err('texto vacío');
      if (/<script/i.test(b.h)) err('no se permite <script>');
      break;
    case 'code':
      if (!b.code.trim()) err('código vacío');
      if (b.lang && !LANGS.includes(b.lang)) err('lang inválido ' + b.lang);
      break;
    case 'quiz':
      if (b.opts.length < 2) err('menos de 2 opciones');
      if (!uniq(b.opts)) err('opciones repetidas');
      if (!(b.ans >= 0 && b.ans < b.opts.length)) err('ans fuera de rango');
      if (!b.why) err('falta explicación (why)');
      break;
    case 'fill': {
      const answers = [...b.code.matchAll(/\[\[([\s\S]*?)\]\]/g)].map(m => m[1]);
      if (!answers.length) err('sin huecos [[...]]');
      if (answers.some(a => !a.trim())) err('hueco vacío');
      if (b.extra.some(x => answers.includes(x))) err('un distractor coincide con una respuesta');
      if (answers.length > 4) err('demasiados huecos (máx. 4)');
      break;
    }
    case 'order':
      if (b.lines.length < 2) err('menos de 2 líneas');
      if (!uniq(b.lines)) err('líneas repetidas');
      break;
    case 'match':
      if (b.pairs.length < 2) err('menos de 2 pares');
      if (!uniq(b.pairs.map(p => p[0])) || !uniq(b.pairs.map(p => p[1]))) err('pares repetidos');
      break;
    case 'arch':
      if (!(b.id in arch)) err(`diagrama "${b.id}" no existe en course.arch`);
      break;
    case 'widget':
      if (!(WIDGET_NAMES as readonly string[]).includes(b.name)) err(`widget "${b.name}" no registrado en WIDGET_NAMES`);
      break;
    case 'bug': {
      const n = b.code.split('\n').length; const ls = Array.isArray(b.line) ? b.line : [b.line];
      if (n < 3) err('muy poco código');
      if (ls.some(l => l < 1 || l > n)) err(`línea ${ls} fuera de rango (1..${n})`);
      if (!b.why) err('falta why');
      break;
    }
    case 'sort':
      if (b.buckets.length < 2) err('menos de 2 categorías');
      if (b.items.some(i => !(i[1] >= 0 && i[1] < b.buckets.length))) err('índice de categoría inválido');
      if (b.buckets.some((_, k) => !b.items.some(i => i[1] === k))) err('una categoría quedó vacía');
      break;
    case 'cmp':
      if (b.a.trim() === b.b.trim()) err('opciones idénticas');
      if (!b.why) err('falta why');
      break;
    case 'chk':
      if (b.items.length < 2) err('menos de 2 pasos');
      break;
  }
  return e;
}

/** Textos que se muestran con <Rich> (solo `código` y **negrita**; tip/warn admiten además <b>, <i> y <code>). */
function richTexts(b: Block): string[] {
  switch (b.t) {
    case 'tip': case 'warn': return [b.h];
    case 'quiz': return [b.q, ...b.opts, b.why ?? ''];
    case 'fill': case 'order': return [b.prompt];
    case 'match': return [b.prompt, ...b.pairs.flat()];
    case 'bug': return [b.q, b.why];
    case 'sort': return [b.prompt, ...b.buckets, ...b.items.map(i => i[0])];
    case 'cmp': return [b.prompt, b.why];
    case 'chk': return [b.prompt, ...b.items];
    default: return [];
  }
}
const ALLOWED_TAGS = new Set(['b', 'i', 'code']);

describe.each(COURSES)('curso $id', course => {
  it('tiene al menos un mundo', () => { expect(course.worlds.length).toBeGreaterThan(0); });
  it('ids únicos', () => {
    expect(uniq(course.worlds.map(w => w.id))).toBe(true);
    course.worlds.forEach(w => expect(uniq(w.lessons.map(l => l.id)), `lecciones repetidas en ${w.id}`).toBe(true));
  });
  it('lecciones completables y bien formadas', () => {
    const errors: string[] = [];
    course.worlds.forEach(w => w.lessons.forEach(l => {
      const where = `${course.id}/${w.id}/${l.id}`;
      if (l.blocks.length < 3) errors.push(`${where}: muy corta`);
      if (!l.blocks.some(b => REQUIRED.has(b.t))) errors.push(`${where}: sin retos`);
      l.blocks.forEach((b, i) => errors.push(...checkBlock(b, `${where}#${i}`, course.arch)));
    }));
    expect(errors).toEqual([]);
  });
  it('los textos <Rich> no contienen HTML sin escapar (p. ej. List<String> fuera de `código`)', () => {
    const errors: string[] = [];
    course.worlds.forEach(w => w.lessons.forEach(l => l.blocks.forEach((b, i) => richTexts(b).forEach(s => {
      const tags = [...s.replace(/`[^`]*`/g, '').matchAll(/<\/?([A-Za-z][A-Za-z0-9]*)[^>]*>|&[a-z]+;/g)];
      const allowed = b.t === 'tip' || b.t === 'warn';
      tags.filter(m => !(allowed && m[1] && ALLOWED_TAGS.has(m[1].toLowerCase()))).forEach(m => errors.push(`${course.id}/${w.id}/${l.id}#${i} [${b.t}]: ${m[0]}`));
    }))));
    expect(errors).toEqual([]);
  });
  it('diagramas de arquitectura válidos', () => {
    const errors: string[] = [];
    Object.entries(course.arch).forEach(([id, d]) => {
      const ids = d.nodes.map(n => n.id);
      if (!uniq(ids)) errors.push(`${id}: nodos repetidos`);
      d.nodes.forEach(n => { if (n.x < 0 || n.x > 100 || n.y < 0 || n.y > 100) errors.push(`${id}.${n.id}: coordenadas fuera de 0..100`); if (!n.does.length || !n.never.length) errors.push(`${id}.${n.id}: faltan does/never`); });
      d.edges.forEach(ed => { if (!ids.includes(ed.from) || !ids.includes(ed.to)) errors.push(`${id}: arista ${ed.from}→${ed.to} apunta a un nodo inexistente`); });
    });
    expect(errors).toEqual([]);
  });
});
