import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { CodeBlock } from '../Code';
import { Seg, WTitle } from './ui';

/* ---------------- Kotlin: null safety ---------------- */
export function NullableW() {
  const [v, setV] = useState<string | null>('Ana');
  const rows: [string, string, string?][] = [
    ['v?.length', v != null ? String(v.length) : 'null', v != null ? 'good' : ''],
    ['v?.length ?: 0', String(v?.length ?? 0), 'good'],
    ['v?.let { saludar(it) }', v != null ? `saludar("${v}")` : '(no se ejecuta)', v != null ? 'good' : ''],
    ['if (v != null) v.length', v != null ? `${v.length}  (smart cast a String)` : '(rama omitida)', v != null ? 'good' : ''],
    ['v!!.length', v != null ? String(v.length) : '💥 NullPointerException', v != null ? 'good' : 'crash'],
    ['v ?: return', v != null ? 'continúa ✔' : 'return (sale)', v != null ? 'good' : ''],
  ];
  return (
    <>
      <WTitle t="Null safety al detalle" sub="Cambia el valor de `val v: String?` y observa cada operador." />
      <div className="w-row">
        <div className="w-col">
          <div className={`optbox ${v != null ? 'has' : 'nil'}`}>{v != null ? `"${v}"` : 'null'}</div>
          <div className="row-btns">
            <button className="btn sm" onClick={() => setV('Ana')}>🎁 "Ana"</button>
            <button className="btn alt sm" onClick={() => setV(null)}>🕳️ null</button>
          </div>
        </div>
        <div className="w-col">{rows.map(([c, o, cls], i) => <div key={i} className="res"><code>{c}</code><span className={`out ${cls ?? ''}`}>{o}</span></div>)}</div>
      </div>
    </>
  );
}

/* ---------------- Kotlin: Flow frío vs StateFlow ---------------- */
export function FlowW() {
  const [kind, setKind] = useState<'cold' | 'state'>('cold');
  const [log, setLog] = useState<string[]>([]); const [subs, setSubs] = useState(0);
  const [value, setValue] = useState(0); const [emitted, setEmitted] = useState(0);
  const reset = (k: 'cold' | 'state') => { setKind(k); setLog([]); setSubs(0); setValue(0); setEmitted(0); };
  const collect = () => {
    const n = subs + 1; setSubs(n);
    if (kind === 'cold') setLog(l => [...l, `🧊 Colector #${n}: el flow arranca DESDE CERO → emite 1, 2, 3`]);
    else setLog(l => [...l, `🔥 Colector #${n}: recibe el valor actual (${value}) y los siguientes`]);
  };
  const emit = () => {
    if (kind !== 'state') return; const v = value + 1; setValue(v); setEmitted(e => e + 1);
    setLog(l => [...l, `📣 value = ${v} → llega a los ${subs} colector(es) activos`]);
  };
  const code = kind === 'cold'
    ? 'val numeros = flow {\n    emit(1); emit(2); emit(3)   // se ejecuta por CADA collect\n}\nnumeros.collect { println(it) }'
    : 'val estado = MutableStateFlow(0)\nestado.value = 1          // siempre tiene un valor actual\nestado.collect { println(it) }   // comparte la emisión';
  return (
    <>
      <WTitle t="Flow frío vs StateFlow caliente" sub="Un `flow { }` es una receta; un `StateFlow` es un valor vivo compartido." />
      <Seg opts={[['cold', '🧊 flow { } (frío)'], ['state', '🔥 StateFlow (caliente)']]} value={kind} onChange={reset} />
      <div className="row-btns" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={collect}>👂 collect()</button>
        {kind === 'state' && <button className="btn alt sm" onClick={emit}>📣 value++</button>}
      </div>
      <div className="log" style={{ minHeight: 60 }}>{log.length ? log.map((l, i) => <div key={i}>› {l}</div>) : 'Pulsa collect()…'}</div>
      <div className="muted" style={{ fontSize: '.8rem' }}>Colectores: {subs}{kind === 'state' ? ` · emisiones: ${emitted}` : ''}</div>
      <CodeBlock code={code} title="Código" />
    </>
  );
}

/* ---------------- React: re-render real con memo ---------------- */
const Hijo = memo(function Hijo({ nombre, onClick, counter }: { nombre: string; onClick?: () => void; counter: (n: string) => void }) {
  counter(nombre);
  return <div className="obj" style={{ minWidth: 130 }}><div className="muted" style={{ fontSize: '.8rem' }}>{nombre}</div>{onClick && <button className="btn sm" onClick={onClick}>hijo</button>}</div>;
});

/** Se renderiza después de los hijos, así que lee contadores ya actualizados. */
function Counts({ counts }: { counts: React.MutableRefObject<Record<string, number>> }) {
  const c = counts.current;
  return <div className="fb">Renders → Padre: <b>{c.Padre ?? 0}</b> · HijoSinProps: <b>{c.HijoSinProps ?? 0}</b> · HijoConCallback: <b>{c.HijoConCallback ?? 0}</b></div>;
}

export function RerenderW() {
  const [n, setN] = useState(0); const [useCb, setUseCb] = useState(false);
  const counts = useRef<Record<string, number>>({}); const [, force] = useState(0);
  const count = (name: string) => { counts.current[name] = (counts.current[name] ?? 0) + 1; };
  const stable = useCallback(() => { /* noop */ }, []);
  const unstable = () => { /* noop */ };
  const inc = () => setN(x => x + 1);
  count('Padre');
  return (
    <>
      <WTitle t="¿Cuántas veces se renderiza cada componente?" sub="Los contadores son **reales**: `memo` evita renders solo si las props son estables." />
      <Seg opts={[['f', 'onClick = función nueva cada render'], ['t', 'onClick = useCallback']]} value={useCb ? 't' : 'f'} onChange={v => { setUseCb(v === 't'); counts.current = {}; }} />
      <div className="row-btns" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={inc}>➕ setState en el Padre ({n})</button>
        <button className="btn alt sm" onClick={() => { counts.current = {}; force(x => x + 1); }}>↺ Reiniciar contadores</button>
      </div>
      <div className="w-row">
        <Hijo nombre="HijoSinProps" counter={count} />
        <Hijo nombre="HijoConCallback" onClick={useCb ? stable : unstable} counter={count} />
      </div>
      <Counts counts={counts} />
      <CodeBlock code={useCb ? 'const onClick = useCallback(() => {}, []);\nconst Hijo = memo(function Hijo({ onClick }) { … });' : 'const onClick = () => {};   // identidad nueva en cada render\nconst Hijo = memo(function Hijo({ onClick }) { … });  // memo no sirve: la prop cambia'} title="Código" />
    </>
  );
}

/* ---------------- React: useEffect y dependencias ---------------- */
type Deps = 'none' | 'empty' | 'dep';
export function EffectW() {
  const [deps, setDeps] = useState<Deps>('dep'); const [count, setCount] = useState(0); const [other, setOther] = useState(0);
  const [log, setLog] = useState<string[]>([]); const [mounted, setMounted] = useState(true);
  const push = (m: string) => setLog(l => [...l.slice(-7), m]);
  const first = useRef(true);
  useEffect(() => { first.current = true; }, [deps, mounted]);
  // Simulación determinista del ciclo de vida (sin ejecutar efectos reales)
  const run = (what: 'mount' | 'count' | 'other' | 'unmount') => {
    if (what === 'mount') { setMounted(true); push('▶ efecto (montaje)'); return; }
    if (what === 'unmount') { setMounted(false); push('🧹 cleanup (desmontaje)'); return; }
    if (!mounted) return;
    if (what === 'count') setCount(c => c + 1); else setOther(o => o + 1);
    const fires = deps === 'none' || (deps === 'dep' && what === 'count');
    if (fires) { push('🧹 cleanup del efecto anterior'); push('▶ efecto vuelve a ejecutarse'); } else push('· efecto NO se ejecuta');
  };
  const arr = deps === 'none' ? '' : deps === 'empty' ? ', []' : ', [count]';
  const reset = (d: Deps) => { setDeps(d); setLog(['▶ efecto (montaje)']); setMounted(true); setCount(0); setOther(0); };
  return (
    <>
      <WTitle t="useEffect y su array de dependencias" sub="Cambia el array y provoca cambios de estado: ¿cuándo se ejecuta el efecto?" />
      <Seg opts={[['none', 'sin array'], ['empty', '[]'], ['dep', '[count]']]} value={deps} onChange={reset} />
      <div className="row-btns" style={{ marginTop: 10 }}>
        <button className="btn sm" onClick={() => run('count')}>count++ ({count})</button>
        <button className="btn alt sm" onClick={() => run('other')}>otro estado++ ({other})</button>
        {mounted ? <button className="btn ghost sm" onClick={() => run('unmount')}>desmontar</button> : <button className="btn ghost sm" onClick={() => run('mount')}>montar</button>}
      </div>
      <div className="log" style={{ minHeight: 70 }}>{log.map((l, i) => <div key={i}>› {l}</div>)}</div>
      <CodeBlock code={`useEffect(() => {\n  console.log("efecto con count =", count);\n  return () => console.log("cleanup");\n}${arr});`} title="Código" />
    </>
  );
}

/* ---------------- TypeScript: narrowing ---------------- */
const VALS: { label: string; v: unknown }[] = [{ label: '"hola"', v: 'hola' }, { label: '42', v: 42 }, { label: 'null', v: null }, { label: '[1, 2]', v: [1, 2] }, { label: '{ id: 1 }', v: { id: 1 } }];
export function NarrowingW() {
  const [i, setI] = useState(0); const val = VALS[i].v;
  const tests: [string, boolean, string][] = [
    ['typeof x === "string"', typeof val === 'string', 'x: string'],
    ['typeof x === "number"', typeof val === 'number', 'x: number'],
    ['x === null', val === null, 'x: null'],
    ['Array.isArray(x)', Array.isArray(val), 'x: any[]'],
    ['typeof x === "object" && x !== null', typeof val === 'object' && val !== null, 'x: object'],
    ['"id" in x (si es objeto)', typeof val === 'object' && val !== null && 'id' in val, 'x: { id: unknown }'],
  ];
  return (
    <>
      <WTitle t="Narrowing: cómo TypeScript afina tipos" sub="Elige un valor `unknown` y mira qué guardas lo estrechan." />
      <Seg opts={VALS.map((x, k) => [String(k), <code key={k}>{x.label}</code>] as [string, React.ReactNode])} value={String(i)} onChange={v => setI(+v)} />
      <div style={{ marginTop: 10 }}>{tests.map(([c, ok, t]) => <div key={c} className="res"><code>if ({c})</code><span className={`out ${ok ? 'good' : ''}`}>{ok ? `✅ entra → ${t}` : '— no entra'}</span></div>)}</div>
    </>
  );
}
