export type AppEvent =
  | { type: 'toast'; msg: string; cls?: string }
  | { type: 'say'; msg: string }
  | { type: 'confetti' };

const subs = new Set<(e: AppEvent) => void>();
export const emit = (e: AppEvent) => subs.forEach(f => f(e));
export const onEvent = (f: (e: AppEvent) => void) => { subs.add(f); return () => { subs.delete(f); }; };
