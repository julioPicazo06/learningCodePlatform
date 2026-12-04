import type { Block, Course } from '../types';
import { shuffle } from './rich';
import { lessonDone, lessonKey } from './store';
import type { State } from './store';

export type BossQuiz = Extract<Block, { t: 'quiz' }>;
export interface BossQuestion { b: BossQuiz; tag: string }

const SIZE = 10;

/** Elige las preguntas del Modo Jefe: de lo ya estudiado si hay suficientes, si no de todo el curso. */
export function pickBossQuestions(course: Course, state: State): { qs: BossQuestion[]; fromStudied: boolean } {
  const all: (BossQuestion & { studied: boolean })[] = [];
  for (const w of course.worlds) {
    for (const l of w.lessons) {
      const studied = lessonDone(state, course.id, lessonKey(w, l));
      for (const b of l.blocks) if (b.t === 'quiz') all.push({ b, tag: `${w.emoji} ${l.title}`, studied });
    }
  }
  const studied = all.filter(q => q.studied);
  const fromStudied = studied.length >= SIZE;
  return { qs: shuffle(fromStudied ? studied : all).slice(0, SIZE), fromStudied };
}
