import { useRef, useState } from 'react';
import type { Block } from '../../types';
import { Rich, shuffle } from '../../lib/rich';
import { CodeBlock, Tokens } from '../Code';
import { useLesson } from '../../lib/course-context';
import { oops } from '../../lib/phrases';

type P<T extends Block['t']> = { b: Extract<Block, { t: T }>; i: number };
const useShell = (i: number) => { const L = useLesson(); return { L, cls: 'block' + (L.isDone(i) ? ' done' : '') }; };

export function Quiz({ b, i }: P<'quiz'>) {
  const { L, cls } = useShell(i);
  const [order] = useState(() => shuffle(b.opts.map((_, k) => k)));
  const [bad, setBad] = useState<number[]>([]); const [solved, setSolved] = useState<number | null>(null); const tries = useRef(0);
  const pick = (k: number) => {
    if (solved !== null || bad.includes(k)) return;
    if (k === b.ans) { setSolved(k); L.complete(i, tries.current === 0); } else { tries.current++; setBad(a => [...a, k]); oops(); }
  };
  return (
    <div className={cls}>
      <span className="tag">🎯 Reto</span>
      <h3><Rich s={b.q} /></h3>
      {b.code && <CodeBlock code={b.code} title="Código" compact />}
      <div className="opts">
        {order.map(k => (
          <button key={k} className={`opt${solved === k ? ' ok' : ''}${bad.includes(k) ? ' bad lock' : ''}${solved !== null ? ' lock' : ''}`} onClick={() => pick(k)}><Rich s={b.opts[k]} /></button>
        ))}
      </div>
      <div className={`why${solved !== null ? ' show' : ''}`}><b>¿Por qué?</b> <Rich s={b.why ?? ''} /></div>
    </div>
  );
}

export function Cmp({ b, i }: P<'cmp'>) {
  const { L, cls } = useShell(i);
  const [opts] = useState(() => shuffle([{ k: 'a' as const, c: b.a }, { k: 'b' as const, c: b.b }]));
  const [bad, setBad] = useState<string[]>([]); const [solved, setSolved] = useState<string | null>(null); const tries = useRef(0);
  const choose = (k: 'a' | 'b') => {
    if (solved || bad.includes(k)) return;
    if (k === b.ans) { setSolved(k); L.complete(i, tries.current === 0); } else { tries.current++; setBad(a => [...a, k]); oops(); }
  };
  return (
    <div className={cls}>
      <span className="tag">🔍 Code review</span>
      <h3><Rich s={b.prompt} /></h3>
      <div className="cmp">
        {opts.map((o, n) => (
          <div key={o.k}>
            <CodeBlock code={o.c} title={`Opción ${n ? 'B' : 'A'}`} />
            <button className={`opt${solved === o.k ? ' ok' : ''}${bad.includes(o.k) ? ' bad lock' : ''}${solved ? ' lock' : ''}`} style={{ marginTop: 8, width: '100%' }} onClick={() => choose(o.k)}>Elegir la opción {n ? 'B' : 'A'}</button>
          </div>
        ))}
      </div>
      <div className={`why${solved ? ' show' : ''}`}><b>👀 Veredicto:</b> <Rich s={b.why} /></div>
    </div>
  );
}

export function Bug({ b, i }: P<'bug'>) {
  const { L, cls } = useShell(i);
  const lines = Array.isArray(b.line) ? b.line : [b.line];
  const [bad, setBad] = useState<number[]>([]); const [ok, setOk] = useState<number | null>(null); const tries = useRef(0);
  const click = (n: number) => {
    if (ok !== null) return;
    if (lines.includes(n)) { setOk(n); L.complete(i, tries.current === 0); }
    else { tries.current++; setBad(a => [...a, n]); oops(); setTimeout(() => setBad(a => a.filter(x => x !== n)), 500); }
  };
  return (
    <div className={cls}>
      <span className="tag">🐞 Caza el bug</span>
      <h3><Rich s={b.q} /></h3>
      <div className="codewrap">
        <div className="ct"><i /><i /><i /><span>Haz clic en la línea con el problema</span></div>
        <pre style={{ padding: '8px 0' }}>
          {b.code.split('\n').map((ln, k) => (
            <div key={k} className={`bugline${ok === k + 1 ? ' ok' : ''}${bad.includes(k + 1) ? ' bad' : ''}`} onClick={() => click(k + 1)}>
              <span className="ln">{k + 1}</span><code><Tokens code={ln || ' '} /></code>
            </div>
          ))}
        </pre>
      </div>
      <div className={`why${ok !== null ? ' show' : ''}`}><b>🔎 El bug:</b> <Rich s={b.why} /></div>
    </div>
  );
}
