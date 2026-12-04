import type { ReactNode } from 'react';
import { Rich } from '../../lib/rich';
import type { Lang } from '../../types';

export interface WidgetProps { lang: Lang }

export const WTitle = ({ t, sub }: { t: string; sub?: string }) => (
  <>
    <div className="widget-title"><span className="tag" style={{ margin: 0 }}>🎮 Simulador</span><h3>{t}</h3></div>
    {sub && <p className="muted" style={{ margin: '-4px 0 10px' }}><Rich s={sub} /></p>}
  </>
);

export function Slider({ label, min, max, step, value, fmt = String, onChange }: { label: string; min: number; max: number; step: number; value: number; fmt?: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
      <code>{fmt(value)}</code>
    </div>
  );
}

export function Seg<T extends string>({ opts, value, onChange, style }: { opts: [T, ReactNode][]; value: T; onChange: (v: T) => void; style?: React.CSSProperties }) {
  return <div className="seg" style={style}>{opts.map(([k, l]) => <button key={k} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>;
}

/** Elige el valor según el lenguaje del curso (con respaldo). */
export const byLang = <T,>(lang: Lang, m: Partial<Record<'swift' | 'kotlin' | 'ts', T>> & { def: T }): T => {
  if (lang === 'swift') return m.swift ?? m.def;
  if (lang === 'kotlin') return m.kotlin ?? m.def;
  if (lang === 'ts' || lang === 'tsx') return m.ts ?? m.def;
  return m.def;
};
