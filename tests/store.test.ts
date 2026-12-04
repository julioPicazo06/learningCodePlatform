import { COURSES } from '../src/courses';
import { completeBlock, getState, lessonDone, lessonKey, requiredIdx, level, resetProgress, BADGES } from '../src/lib/store';

describe('store', () => {
  beforeEach(() => resetProgress());
  it('completar los retos marca la lección, da XP y logros', () => {
    const c = COURSES[0]; const w = c.worlds[0]; const l = w.lessons[0];
    const req = requiredIdx(l);
    req.forEach((i, n) => completeBlock(c, w, l, i, n % 2 === 0));
    const s = getState();
    expect(lessonDone(s, c.id, lessonKey(w, l))).toBe(true);
    expect(s.xp).toBeGreaterThanOrEqual(req.length * 5 + 25);
    expect(s.badges).toContain('first');
    expect(level(s.xp)).toBeGreaterThanOrEqual(1);
  });
  it('el progreso es independiente por curso', () => {
    const [a, b] = COURSES; const l = a.worlds[0].lessons[0];
    requiredIdx(l).forEach(i => completeBlock(a, a.worlds[0], l, i, true));
    expect(getState().courses[b.id]).toBeUndefined();
  });
  it('los ids de logros son únicos', () => {
    expect(new Set(BADGES.map(b => b.id)).size).toBe(BADGES.length);
  });
});
