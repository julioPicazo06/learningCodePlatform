import { COURSES } from '../src/courses';
import { pickBossQuestions } from '../src/lib/boss';
import { lessonKey } from '../src/lib/store';
import type { State } from '../src/lib/store';

const state = (courses: State['courses'] = {}): State => ({ xp: 0, streak: 0, last: null, firstTry: 0, bosses: 0, badges: [], courses });
const course = COURSES[0];

describe('pickBossQuestions', () => {
  it('sin progreso: 10 quizzes distintos de todo el temario', () => {
    const { qs, fromStudied } = pickBossQuestions(course, state());
    expect(fromStudied).toBe(false);
    expect(qs).toHaveLength(10);
    expect(new Set(qs.map(q => q.b)).size).toBe(10);
  });

  it('con 10+ quizzes estudiados: solo de lecciones completadas', () => {
    const lessons: Record<string, true> = {};
    const studied = new Set<string>();
    for (const w of course.worlds.slice(0, 3)) for (const l of w.lessons) { lessons[lessonKey(w, l)] = true; studied.add(`${w.emoji} ${l.title}`); }
    const { qs, fromStudied } = pickBossQuestions(course, state({ [course.id]: { blocks: {}, lessons } }));
    expect(fromStudied).toBe(true);
    expect(qs.every(q => studied.has(q.tag))).toBe(true);
  });
});
