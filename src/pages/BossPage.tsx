import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCourse } from '../lib/course-context';
import { getState, recordBoss } from '../lib/store';
import { pickBossQuestions } from '../lib/boss';
import type { BossQuestion } from '../lib/boss';
import { Rich, shuffle } from '../lib/rich';
import { CodeBlock } from '../components/Code';
import { cheer, oops } from '../lib/phrases';

export default function BossPage() {
  const c = useCourse();
  const draw = (id: number) => ({ id, ...pickBossQuestions(c, getState()) });
  const [battle, setBattle] = useState(() => draw(0));
  return <Battle key={battle.id} qs={battle.qs} fromStudied={battle.fromStudied} onAgain={() => setBattle(b => draw(b.id + 1))} courseId={c.id} />;
}

function Battle({ qs, fromStudied, onAgain, courseId }: { qs: BossQuestion[]; fromStudied: boolean; onAgain: () => void; courseId: string }) {
  const [idx, setIdx] = useState(0); const [hearts, setHearts] = useState(3); const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null); const [result, setResult] = useState<number | null>(null);
  const q = qs[idx]; const finished = idx >= qs.length || hearts <= 0;
  const order = useMemo(() => (q ? shuffle(q.b.opts.map((_, k) => k)) : []), [q]);
  const recorded = useRef(false);
  useEffect(() => {
    if (finished && !recorded.current) { recorded.current = true; setResult(recordBoss(score, qs.length, hearts > 0)); }
  }, [finished, score, hearts, qs.length]);
  const choose = (k: number) => {
    if (answer !== null) return; setAnswer(k);
    if (k === q.b.ans) { setScore(s => s + 1); cheer(); } else { setHearts(h => h - 1); oops(); }
  };
  const hud = (
    <div className="hud"><span>{'❤️'.repeat(hearts)}{'🖤'.repeat(3 - hearts)}</span><span className="muted">Pregunta {Math.min(idx + 1, qs.length)}/{qs.length}</span><span>🎯 {score}</span></div>
  );
  return (
    <>
      <div className="wheader"><div className="em">⚔️</div><div><h1>Modo Jefe</h1><p>{qs.length} preguntas al azar de {fromStudied ? 'lo que ya estudiaste' : 'todo el temario'}. Tienes 3 vidas ❤️. Cada acierto vale 5 XP.</p></div></div>
      {hud}
      {finished ? (
        <div className="complete" style={{ borderColor: hearts > 0 ? 'var(--ok)' : 'var(--bad)' }}>
          <div style={{ fontSize: '3.4rem' }}>{hearts > 0 ? '🏆' : '💀'}</div>
          <h2>{hearts > 0 ? '¡Jefe derrotado!' : 'Te quedaste sin vidas'}</h2>
          <p className="muted">Aciertos: {score}/{qs.length} · +{result ?? 0} XP</p>
          <div className="row-btns" style={{ justifyContent: 'center' }}>
            <button className="btn" onClick={onAgain}>⚔️ Otra batalla</button>
            <Link className="btn alt" to={`/c/${courseId}`}>Volver al mapa</Link>
          </div>
        </div>
      ) : (
        <div className="block">
          <span className="tag">{q.tag}</span>
          <h3><Rich s={q.b.q} /></h3>
          {q.b.code && <CodeBlock code={q.b.code} title="Código" compact />}
          <div className="opts">
            {order.map(k => (
              <button key={k} className={`opt${answer !== null && k === q.b.ans ? ' ok' : ''}${answer === k && k !== q.b.ans ? ' bad' : ''}${answer !== null ? ' lock' : ''}`} onClick={() => choose(k)}><Rich s={q.b.opts[k]} /></button>
            ))}
          </div>
          <div className={`why${answer !== null ? ' show' : ''}`}><b>¿Por qué?</b> <Rich s={q.b.why ?? ''} /></div>
          {answer !== null && <button className="btn sm" style={{ marginTop: 12 }} onClick={() => { setIdx(i => i + 1); setAnswer(null); }}>{idx + 1 >= qs.length || hearts <= 0 ? 'Ver resultado' : 'Siguiente →'}</button>}
        </div>
      )}
    </>
  );
}
