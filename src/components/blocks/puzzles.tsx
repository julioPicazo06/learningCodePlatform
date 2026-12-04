import { useMemo, useRef, useState } from 'react';
import type { Block } from '../../types';
import { Rich, shuffle } from '../../lib/rich';
import { CodeBlock, Tokens } from '../Code';
import { useCourse, useLesson } from '../../lib/course-context';
import { oops } from '../../lib/phrases';
import { setCheck, useStore } from '../../lib/store';

type P<T extends Block['t']> = { b: Extract<Block, { t: T }>; i: number };
const useShell = (i: number) => { const L = useLesson(); return { L, cls: 'block' + (L.isDone(i) ? ' done' : '') }; };

/* ---------- Completar código ---------- */
export function Fill({ b, i }: P<'fill'>) {
  const { L, cls } = useShell(i);
  const { code, answers } = useMemo(() => {
    const answers: string[] = []; let n = 0;
    const code = b.code.replace(/\[\[([\s\S]*?)\]\]/g, (_, a: string) => { answers.push(a); return `⟦${n++}⟧`; });
    return { code, answers };
  }, [b.code]);
  const [chips] = useState(() => shuffle(answers.concat(b.extra).map((w, id) => ({ w, id }))));
  const [vals, setVals] = useState<(number | null)[]>(() => Array(answers.length).fill(null));
  const [res, setRes] = useState<('ok' | 'bad' | null)[]>(() => Array(answers.length).fill(null));
  const [fb, setFb] = useState<{ ok: boolean; msg: string } | null>(null); const [solved, setSolved] = useState(false); const tries = useRef(0);
  const word = (id: number | null) => (id === null ? '' : chips.find(c => c.id === id)!.w);
  const place = (id: number) => { if (solved) return; const k = vals.indexOf(null); if (k < 0) return; setVals(v => v.map((x, j) => (j === k ? id : x))); setRes(r => r.map(() => null)); setFb(null); };
  const free = (k: number) => { if (solved || vals[k] === null) return; setVals(v => v.map((x, j) => (j === k ? null : x))); setRes(r => r.map(() => null)); setFb(null); };
  const check = () => {
    if (solved) return;
    if (vals.includes(null)) { setFb({ ok: false, msg: 'Faltan huecos por rellenar.' }); return; }
    const r = vals.map((v, k) => (word(v) === answers[k] ? 'ok' : 'bad') as 'ok' | 'bad'); setRes(r);
    if (r.every(x => x === 'ok')) { setSolved(true); setFb({ ok: true, msg: '¡Correcto! 🎉' }); L.complete(i, tries.current === 0); }
    else { tries.current++; setFb({ ok: false, msg: 'Algo no cuadra: haz clic en un hueco para quitarlo y reintenta.' }); oops(); }
  };
  return (
    <div className={cls}>
      <span className="tag">🧩 Completa el código</span>
      <h3><Rich s={b.prompt} /></h3>
      <CodeBlock code={code} title="Completa los huecos" blank={k => (
        <button className={`blank${vals[k] !== null ? ' filled' : ''}${res[k] ? ' ' + res[k] : ''}`} onClick={() => free(k)}>{word(vals[k])}</button>
      )} />
      <div className="bank">{chips.map(c => <button key={c.id} className={`piece${vals.includes(c.id) ? ' used' : ''}`} onClick={() => place(c.id)}>{c.w}</button>)}</div>
      <div className="row-btns">
        <button className="btn sm" onClick={check}>Comprobar</button>
        <button className="btn alt sm" onClick={() => { if (!solved) { setVals(v => v.map(() => null)); setRes(r => r.map(() => null)); setFb(null); } }}>Reiniciar</button>
        {fb && <div className={`fb ${fb.ok ? 'ok' : 'bad'}`}>{fb.msg}</div>}
      </div>
    </div>
  );
}

/* ---------- Ordenar ---------- */
export function Order({ b, i }: P<'order'>) {
  const { L, cls } = useShell(i);
  const items = useMemo(() => b.lines.map((t, id) => ({ t, id })), [b.lines]);
  const [pool, setPool] = useState(() => { let p = shuffle(items); let g = 0; while (items.length > 1 && p.every((x, k) => x.id === k) && g++ < 10) p = shuffle(items); return p; });
  const [ans, setAns] = useState<typeof items>([]);
  const [fb, setFb] = useState<{ ok: boolean; msg: string } | null>(null); const [solved, setSolved] = useState(false); const tries = useRef(0);
  const piece = (it: { t: string; id: number }, fn: () => void) => (
    <button key={it.id} className="piece" onClick={fn}>{b.code ? <Tokens code={it.t} /> : it.t}</button>
  );
  const check = () => {
    if (solved) return;
    if (ans.length !== items.length) { setFb({ ok: false, msg: 'Usa todas las piezas.' }); return; }
    if (ans.every((x, k) => x.id === k)) { setSolved(true); setFb({ ok: true, msg: '¡Orden perfecto! 🎉' }); L.complete(i, tries.current === 0); }
    else { tries.current++; setFb({ ok: false, msg: 'Ese orden no es el correcto. Revisa y reintenta.' }); oops(); }
  };
  return (
    <div className={cls}>
      <span className="tag">🔀 Ordena</span>
      <h3><Rich s={b.prompt} /></h3>
      <div className="lines">{pool.map(it => piece(it, () => { if (solved) return; setPool(p => p.filter(x => x !== it)); setAns(a => [...a, it]); setFb(null); }))}</div>
      <div className="muted">Tu respuesta:</div>
      <div className={`dropzone${solved ? ' ok' : ''}`}>{ans.map(it => piece(it, () => { if (solved) return; setAns(a => a.filter(x => x !== it)); setPool(p => [...p, it]); setFb(null); }))}</div>
      <div className="row-btns">
        <button className="btn sm" onClick={check}>Comprobar</button>
        <button className="btn alt sm" onClick={() => { if (!solved) { setPool(shuffle(items)); setAns([]); setFb(null); } }}>Reiniciar</button>
        {fb && <div className={`fb ${fb.ok ? 'ok' : 'bad'}`}>{fb.msg}</div>}
      </div>
    </div>
  );
}

/* ---------- Relacionar ---------- */
export function Match({ b, i }: P<'match'>) {
  const { L, cls } = useShell(i);
  const right = useMemo(() => shuffle(b.pairs.map((p, k) => ({ k, t: p[1] }))), [b.pairs]);
  const [sel, setSel] = useState<number | null>(null); const [done, setDone] = useState<number[]>([]); const [bad, setBad] = useState<number | null>(null); const tries = useRef(0);
  const clickRight = (k: number) => {
    if (sel === null || done.includes(k)) return;
    if (sel === k) { const nd = [...done, k]; setDone(nd); setSel(null); if (nd.length === b.pairs.length) L.complete(i, tries.current === 0); }
    else { tries.current++; setBad(k); setTimeout(() => setBad(null), 400); oops(); }
  };
  return (
    <div className={cls}>
      <span className="tag">🔗 Relaciona</span>
      <h3><Rich s={b.prompt} /></h3>
      <div className="match">
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          {b.pairs.map((p, k) => <button key={k} className={`piece${done.includes(k) ? ' ok' : ''}${sel === k ? ' sel' : ''}`} onClick={() => { if (!done.includes(k)) setSel(k); }}><Rich s={p[0]} /></button>)}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          {right.map(r => <button key={r.k} className={`piece${done.includes(r.k) ? ' ok' : ''}${bad === r.k ? ' bad' : ''}`} onClick={() => clickRight(r.k)}><Rich s={r.t} /></button>)}
        </div>
      </div>
      {done.length === b.pairs.length && <div className="fb ok">¡Todo conectado! 🎉</div>}
    </div>
  );
}

/* ---------- Clasificar ---------- */
interface SortItem { t: string; b: number; k: number; at: number | null; bad: boolean }
export function Sort({ b, i }: P<'sort'>) {
  const { L, cls } = useShell(i);
  const [items, setItems] = useState<SortItem[]>(() => shuffle(b.items.map((it, k) => ({ t: it[0], b: it[1], k, at: null, bad: false }))));
  const [sel, setSel] = useState<number | null>(null);
  const [fb, setFb] = useState<{ ok: boolean; msg: string } | null>(null); const [solved, setSolved] = useState(false); const tries = useRef(0);
  const clickPiece = (it: SortItem) => {
    if (solved) return;
    if (it.at !== null) { setItems(a => a.map(x => (x.k === it.k ? { ...x, at: null } : x))); setSel(null); }
    else setSel(s => (s === it.k ? null : it.k));
  };
  const clickBucket = (bi: number) => { if (solved || sel === null) return; setItems(a => a.map(x => (x.k === sel ? { ...x, at: bi } : x))); setSel(null); };
  const check = () => {
    if (solved) return;
    if (items.some(x => x.at === null)) { setFb({ ok: false, msg: 'Clasifica todas las piezas.' }); return; }
    const wrong = items.filter(x => x.at !== x.b);
    if (!wrong.length) { setSolved(true); setFb({ ok: true, msg: '¡Todo en su sitio! 🎉' }); L.complete(i, tries.current === 0); return; }
    tries.current++; oops();
    setFb({ ok: false, msg: `${wrong.length} pieza(s) en la categoría equivocada; vuelven al montón.` });
    setItems(a => a.map(x => (x.at !== x.b ? { ...x, bad: true } : x)));
    setTimeout(() => setItems(a => a.map(x => (x.bad ? { ...x, bad: false, at: null } : x))), 900);
  };
  const pc = (it: SortItem) => <button key={it.k} className={`piece${sel === it.k ? ' sel' : ''}${it.bad ? ' bad' : ''}`} onClick={e => { e.stopPropagation(); clickPiece(it); }}><Rich s={it.t} /></button>;
  return (
    <div className={cls}>
      <span className="tag">🗂️ Clasifica</span>
      <h3><Rich s={b.prompt} /></h3>
      <p className="muted" style={{ margin: '0 0 8px' }}>Toca una pieza y luego toca la categoría donde va (toca una pieza colocada para devolverla).</p>
      <div className="bank">{items.filter(x => x.at === null).map(pc)}</div>
      <div className="buckets">
        {b.buckets.map((name, bi) => (
          <div key={bi} className="bucket" onClick={() => clickBucket(bi)}>
            <div className="bt"><Rich s={name} /></div>
            <div className="bz">{items.filter(x => x.at === bi).map(pc)}</div>
          </div>
        ))}
      </div>
      <div className="row-btns"><button className="btn sm" onClick={check}>Comprobar</button>{fb && <div className={`fb ${fb.ok ? 'ok' : 'bad'}`}>{fb.msg}</div>}</div>
    </div>
  );
}

/* ---------- Misión práctica ---------- */
export function Chk({ b, i }: P<'chk'>) {
  const { L, cls } = useShell(i); const course = useCourse(); const st = useStore();
  const k0 = `${L.lessonKey}#${i}:`; const checked = (n: number) => !!st.courses[course.id]?.blocks[k0 + n];
  const toggle = (n: number, on: boolean) => {
    setCheck(course, L.lessonKey, i, n, on);
    if (on && b.items.every((_, j) => j === n || checked(j)) && !L.isDone(i)) L.complete(i, true);
  };
  return (
    <div className={cls}>
      <span className="tag">🛠️ Misión práctica</span>
      <h3><Rich s={b.prompt} /></h3>
      <p className="muted" style={{ margin: '0 0 8px' }}>Hazlo en tu editor y marca cada paso cuando lo termines.</p>
      <div className="checklist">
        {b.items.map((t, n) => (
          <label key={n} className={`ck${checked(n) ? ' on' : ''}`}><input type="checkbox" checked={checked(n)} onChange={e => toggle(n, e.target.checked)} /><span><Rich s={t} /></span></label>
        ))}
      </div>
    </div>
  );
}
