import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ArchDiagram, ArchNode } from '../../types';
import { Rich } from '../../lib/rich';
import { CodeBlock } from '../Code';
import { useCourse } from '../../lib/course-context';

interface Geom { d: string; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }

export function ArchView({ id }: { id: string }) {
  const course = useCourse();
  const D: ArchDiagram | undefined = course.arch[id];
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [geoms, setGeoms] = useState<Geom[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [sel, setSel] = useState<ArchNode | null>(null);
  const [pulse, setPulse] = useState<string[]>([]);
  const [caption, setCaption] = useState<string | null>(null);

  const measure = useCallback(() => {
    const stage = stageRef.current; if (!stage || !D) return;
    const sr = stage.getBoundingClientRect(); if (!sr.width) return;
    const rect: Record<string, { cx: number; cy: number; hw: number; hh: number }> = {};
    D.nodes.forEach(n => {
      const el = nodeRefs.current[n.id]; if (!el) return;
      const r = el.getBoundingClientRect();
      rect[n.id] = { cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2, hw: r.width / 2, hh: r.height / 2 };
    });
    const gs: Geom[] = D.edges.map(e => {
      const a = rect[e.from], c = rect[e.to];
      const dx = c.cx - a.cx, dy = c.cy - a.cy; const len = Math.hypot(dx, dy) || 1; const ux = dx / len, uy = dy / len; const nx = -uy, ny = ux;
      const rev = D.edges.some(o => o.from === e.to && o.to === e.from); const off = rev ? 13 : 0;
      const dist = (r: { hw: number; hh: number }) => Math.min(ux ? r.hw / Math.abs(ux) : 1e9, uy ? r.hh / Math.abs(uy) : 1e9);
      const x1 = a.cx + nx * off + ux * (dist(a) + 4), y1 = a.cy + ny * off + uy * (dist(a) + 4);
      const x2 = c.cx + nx * off - ux * (dist(c) + 8), y2 = c.cy + ny * off - uy * (dist(c) + 8);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const vertical = Math.abs(nx) > 0.6;
      return {
        d: `M${x1} ${y1} L${x2} ${y2}`,
        lx: vertical ? mx + nx * 8 : mx + nx * (rev ? 12 : 11), ly: vertical ? my + 4 : my + ny * (rev ? 12 : 11) + 4,
        anchor: vertical ? (nx > 0 ? 'start' : 'end') : 'middle',
      } as Geom;
    });
    setGeoms(gs); setSize({ w: sr.width, h: sr.height });
  }, [D]);

  useLayoutEffect(() => { measure(); }, [measure]);
  useEffect(() => {
    const stage = stageRef.current; if (!stage) return;
    const ro = new ResizeObserver(() => measure()); ro.observe(stage);
    return () => ro.disconnect();
  }, [measure]);

  // reproducción automática del flujo
  const stepRef = useRef(-1);
  useEffect(() => {
    if (!playing || !D) return;
    const advance = () => {
      const next = stepRef.current + 1;
      if (next >= D.edges.length) { stepRef.current = -1; setStep(-1); setPlaying(false); setCaption(`🔁 **Fin del ciclo.** ${D.end ?? 'Y vuelve a empezar con la siguiente acción.'}`); return; }
      stepRef.current = next; setStep(next); setPulse([D.edges[next].from, D.edges[next].to]);
      setCaption(`**Paso ${next + 1}/${D.edges.length}:** ${D.edges[next].desc}`);
    };
    advance();
    const t = setInterval(advance, 2600);
    return () => clearInterval(t);
  }, [playing, D]);

  if (!D) return <div className="block warn">Diagrama «{id}» no encontrado.</div>;
  const manual = () => {
    setPlaying(false);
    const next = (stepRef.current + 1) % D.edges.length; stepRef.current = next; setStep(next);
    setPulse([D.edges[next].from, D.edges[next].to]); setCaption(`**Paso ${next + 1}/${D.edges.length}:** ${D.edges[next].desc}`);
  };
  const reset = () => { setPlaying(false); stepRef.current = -1; setStep(-1); setPulse([]); setCaption(null); };

  return (
    <div className="block">
      <span className="tag">🧭 Diagrama interactivo</span>
      <h3>{D.title}</h3>
      <p className="muted" style={{ margin: '0 0 10px' }}>Haz clic en cada pieza para ver qué hace (y qué NO debe hacer). Pulsa ▶ para ver el flujo paso a paso.</p>
      <div className="arch-wrap">
        <div className="stage" ref={stageRef}>
          <svg viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}>
            <defs>
              <marker id={`ah-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7a86c4" /></marker>
              <marker id={`aha-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)" /></marker>
            </defs>
            {geoms.map((g, k) => {
              const e = D.edges[k]; const act = k === step;
              return (
                <g key={k}>
                  <path d={g.d} className={`edge${e.dash ? ' dash' : ''}${act ? ' act' : ''}`} markerEnd={`url(#${act ? 'aha' : 'ah'}-${id})`} />
                  <text className={`elabel${act ? ' act' : ''}`} textAnchor={g.anchor} x={g.lx} y={g.ly}>{k + 1}. {e.l}</text>
                  {act && <circle r="6" fill="#ffd2c2"><animateMotion dur="0.9s" repeatCount="indefinite" path={g.d} /></circle>}
                </g>
              );
            })}
          </svg>
          {D.nodes.map(n => (
            <button key={n.id} ref={el => { nodeRefs.current[n.id] = el; }} className={`an${sel?.id === n.id ? ' sel' : ''}${pulse.includes(n.id) ? ' pulse' : ''}`}
              style={{ left: `${n.x}%`, top: `${n.y}%`, '--c': n.c } as React.CSSProperties} onClick={() => setSel(n)} onAnimationEnd={() => setPulse([])}>
              <span className="e">{n.e}</span>{n.l}{n.sub && <small>{n.sub}</small>}
            </button>
          ))}
        </div>
      </div>
      <div className="arch-bar">
        <button className="btn sm" onClick={() => (playing ? setPlaying(false) : setPlaying(true))}>{playing ? '⏸ Pausar' : '▶ Ver flujo'}</button>
        <button className="btn alt sm" onClick={manual}>Paso ⏭</button>
        <button className="btn alt sm" onClick={reset}>⏹ Reiniciar</button>
        <div className="caption"><Rich s={caption ?? D.intro ?? 'Pulsa ▶ para ver el recorrido de una acción del usuario.'} /></div>
      </div>
      {sel && (
        <div className="detail show">
          <h4>{sel.e} {sel.l}</h4>
          <Rich s={sel.role} as="div" />
          <div className="cols">
            <div className="yes"><b>✅ Hace</b><ul>{sel.does.map((x, i) => <li key={i}><Rich s={x} /></li>)}</ul></div>
            <div className="no"><b>🚫 Nunca debe</b><ul>{sel.never.map((x, i) => <li key={i}><Rich s={x} /></li>)}</ul></div>
          </div>
          {sel.code && <CodeBlock code={sel.code} title={sel.file ?? ''} />}
        </div>
      )}
      {D.note && <div className="muted"><Rich s={D.note} /></div>}
    </div>
  );
}
