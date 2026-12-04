import { useRef, useState } from 'react';
import type { Block } from '../../types';
import { useLesson } from '../../lib/course-context';
import { oops } from '../../lib/phrases';

export type BlockProps<T extends Block['t']> = { b: Extract<Block, { t: T }>; i: number };
export interface Feedback { ok: boolean; msg: string }

/** Clase CSS del contenedor de un reto (marca "completado"). */
export const useBlockCls = (i: number) => 'block' + (useLesson().isDone(i) ? ' done' : '');

/** Estado común de todo reto: clase CSS y conteo de intentos (acierto a la primera = más XP). */
export function useAttempts(i: number) {
  const L = useLesson(); const tries = useRef(0); const cls = useBlockCls(i);
  return {
    cls,
    succeed: () => L.complete(i, tries.current === 0),
    fail: () => { tries.current++; oops(); },
  };
}

/** Elección entre opciones (quiz, code review): las falladas se bloquean y el acierto cierra el reto. */
export function useChoice<K extends string | number>(i: number, correct: K) {
  const a = useAttempts(i);
  const [bad, setBad] = useState<K[]>([]); const [solved, setSolved] = useState<K | null>(null);
  const choose = (k: K) => {
    if (solved !== null || bad.includes(k)) return;
    if (k === correct) { setSolved(k); a.succeed(); } else { setBad(x => [...x, k]); a.fail(); }
  };
  return { cls: a.cls, bad, solved, choose };
}

export const FeedbackMsg = ({ fb }: { fb: Feedback | null }) => (fb ? <div className={`fb ${fb.ok ? 'ok' : 'bad'}`}>{fb.msg}</div> : null);

export function Controls({ onCheck, onReset, fb }: { onCheck: () => void; onReset?: () => void; fb: Feedback | null }) {
  return (
    <div className="row-btns">
      <button className="btn sm" onClick={onCheck}>Comprobar</button>
      {onReset && <button className="btn alt sm" onClick={onReset}>Reiniciar</button>}
      <FeedbackMsg fb={fb} />
    </div>
  );
}
