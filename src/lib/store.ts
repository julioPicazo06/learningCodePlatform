import { useSyncExternalStore } from 'react';
import { COURSES } from '../courses';
import { REQUIRED } from '../types';
import type { Course, Lesson, World } from '../types';
import { emit } from './events';

export const XP_LEVEL = 150;
export const TITLES = ['Aprendiz', 'Explorador', 'Programador', 'Dev', 'Arquitecto', 'Senior', 'Maestro'];

export interface CourseProgress { blocks: Record<string, true>; lessons: Record<string, true> }
export interface State {
  xp: number; streak: number; last: string | null; firstTry: number; bosses: number;
  badges: string[]; courses: Record<string, CourseProgress>;
}

const KEY = 'devquest.v1';
const LEGACY = 'swiftquest.v1';
const fresh = (): State => ({ xp: 0, streak: 0, last: null, firstTry: 0, bosses: 0, badges: [], courses: {} });

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
    const old = localStorage.getItem(LEGACY); // migración desde la versión HTML pura (solo curso Swift)
    if (old) {
      const o = JSON.parse(old);
      return {
        ...fresh(), xp: o.xp ?? 0, streak: o.streak ?? 0, last: o.last ?? null, firstTry: o.firstTry ?? 0, bosses: o.bosses ?? 0,
        badges: (o.badges ?? []).map((b: string) => (b.startsWith('w-') ? `w-swift-${b.slice(2)}` : b)),
        courses: { swift: { blocks: o.blocks ?? {}, lessons: o.lessons ?? {} } },
      };
    }
  } catch { /* storage no disponible */ }
  return fresh();
}

let state: State = load();
const listeners = new Set<() => void>();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };
function update(fn: (d: State) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next; persist(); listeners.forEach(l => l());
}
export const getState = () => state;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useStore = (): State => useSyncExternalStore(subscribe, getState);

/* ---------- Selectores ---------- */
export const level = (xp: number) => Math.floor(xp / XP_LEVEL) + 1;
export const levelTitle = (xp: number) => TITLES[Math.min(level(xp) - 1, TITLES.length - 1)];
export const requiredIdx = (l: Lesson) => l.blocks.map((b, i) => (REQUIRED.has(b.t) ? i : -1)).filter(i => i >= 0);
export const lessonKey = (w: World, l: Lesson) => `${w.id}.${l.id}`;
const prog = (s: State, courseId: string): CourseProgress => s.courses[courseId] ?? { blocks: {}, lessons: {} };
export const blockDone = (s: State, courseId: string, key: string) => !!prog(s, courseId).blocks[key];
export const lessonDone = (s: State, courseId: string, key: string) => !!prog(s, courseId).lessons[key];
export const worldDoneCount = (s: State, c: Course, w: World) => w.lessons.filter(l => lessonDone(s, c.id, lessonKey(w, l))).length;
export const courseTotals = (s: State, c: Course) => {
  const total = c.worlds.reduce((a, w) => a + w.lessons.length, 0);
  const done = c.worlds.reduce((a, w) => a + worldDoneCount(s, c, w), 0);
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
};
export function nextLesson(s: State, c: Course): { w: World; i: number } | null {
  for (const w of c.worlds) for (let i = 0; i < w.lessons.length; i++) if (!lessonDone(s, c.id, lessonKey(w, w.lessons[i]))) return { w, i };
  return null;
}

/* ---------- Logros ---------- */
export interface Badge { id: string; e: string; n: string; d: string; test: (s: State) => boolean }
const courseComplete = (s: State, c: Course) => c.worlds.length > 0 && courseTotals(s, c).done === courseTotals(s, c).total;
export const BADGES: Badge[] = [
  { id: 'first', e: '🌱', n: 'Primer paso', d: 'Completa tu primera lección', test: s => Object.values(s.courses).some(c => Object.keys(c.lessons).length > 0) },
  ...COURSES.flatMap(c => c.worlds.map(w => ({
    id: `w-${c.id}-${w.id}`, e: w.emoji, n: `${c.emoji} ${w.title}`, d: `Completa el mundo «${w.title}» de ${c.name}`,
    test: (s: State) => worldDoneCount(s, c, w) === w.lessons.length,
  }))),
  ...COURSES.map(c => ({ id: `c-${c.id}`, e: c.emoji, n: `Maestro de ${c.name}`, d: `Completa TODO el curso ${c.name}`, test: (s: State) => courseComplete(s, c) })),
  { id: 'lv5', e: '⭐', n: 'Nivel 5', d: 'Llega al nivel 5', test: s => level(s.xp) >= 5 },
  { id: 'lv10', e: '🌟', n: 'Nivel 10', d: 'Llega al nivel 10', test: s => level(s.xp) >= 10 },
  { id: 'streak3', e: '🔥', n: 'En racha', d: '3 días seguidos aprendiendo', test: s => s.streak >= 3 },
  { id: 'streak7', e: '🚒', n: 'Imparable', d: '7 días seguidos aprendiendo', test: s => s.streak >= 7 },
  { id: 'ft10', e: '🎯', n: 'Puntería', d: '10 retos a la primera', test: s => s.firstTry >= 10 },
  { id: 'ft40', e: '🏹', n: 'Francotirador', d: '40 retos a la primera', test: s => s.firstTry >= 40 },
  { id: 'boss', e: '⚔️', n: 'Cazador de jefes', d: 'Supera el Modo Jefe', test: s => s.bosses >= 1 },
  { id: 'boss5', e: '🗡️', n: 'Leyenda de las batallas', d: 'Supera el Modo Jefe 5 veces', test: s => s.bosses >= 5 },
  { id: 'poly', e: '🌍', n: 'Políglota', d: 'Completa al menos una lección en 2 cursos distintos', test: s => Object.values(s.courses).filter(c => Object.keys(c.lessons).length > 0).length >= 2 },
  { id: 'all', e: '🎓', n: 'Maestro DevQuest', d: 'Completa TODOS los cursos', test: s => COURSES.every(c => courseComplete(s, c)) },
];
export function checkBadges() {
  const earned = BADGES.filter(b => !state.badges.includes(b.id) && b.test(state));
  if (!earned.length) return;
  update(d => { d.badges.push(...earned.map(b => b.id)); });
  earned.forEach(b => emit({ type: 'toast', msg: `${b.e} Logro: ${b.n}`, cls: 'badge-t' }));
}

/* ---------- Acciones ---------- */
const today = () => new Date().toLocaleDateString('en-CA');
export function addXP(n: number) {
  const before = level(state.xp);
  update(d => {
    const t = today();
    if (d.last !== t) {
      const y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
      d.streak = d.last === y ? d.streak + 1 : 1; d.last = t;
    }
    d.xp += n;
  });
  emit({ type: 'toast', msg: `+${n} XP ⚡` });
  if (level(state.xp) > before) {
    emit({ type: 'toast', msg: `🎊 ¡Nivel ${level(state.xp)}: ${levelTitle(state.xp)}!` });
    emit({ type: 'confetti' }); emit({ type: 'say', msg: '¡Subiste de nivel! 🎊' });
  }
  checkBadges();
}

export function completeBlock(course: Course, world: World, lesson: Lesson, idx: number, firstTry: boolean) {
  const key = lessonKey(world, lesson); const bk = `${key}#${idx}`;
  if (blockDone(state, course.id, bk)) return;
  update(d => { (d.courses[course.id] ??= { blocks: {}, lessons: {} }).blocks[bk] = true; if (firstTry) d.firstTry++; });
  addXP(firstTry ? 10 : 5);
  if (requiredIdx(lesson).every(j => blockDone(state, course.id, `${key}#${j}`))) finishLesson(course.id, key);
}

/** Marca la lección como terminada, da +25 XP y confeti. Idempotente: devuelve false si ya estaba terminada. */
export function finishLesson(courseId: string, key: string): boolean {
  if (lessonDone(state, courseId, key)) return false;
  update(d => { (d.courses[courseId] ??= { blocks: {}, lessons: {} }).lessons[key] = true; });
  addXP(25); emit({ type: 'confetti' });
  return true;
}

export function setCheck(course: Course, key: string, i: number, n: number, on: boolean) {
  update(d => {
    const p = (d.courses[course.id] ??= { blocks: {}, lessons: {} });
    const k = `${key}#${i}:${n}`;
    if (on) p.blocks[k] = true; else delete p.blocks[k];
  });
}

export function recordBoss(score: number, total: number, win: boolean) {
  const xp = score * 5 + (win && score === total ? 25 : 0);
  if (xp) addXP(xp);
  if (win) { update(d => { d.bosses++; }); emit({ type: 'confetti' }); checkBadges(); }
  return xp;
}

export function resetProgress() { update(d => { Object.assign(d, fresh()); }); }
