import { useState } from 'react';
import { CodeBlock } from '../Code';
import { Seg, WTitle } from './ui';

/* ---------------- Opcionales ---------------- */
export function OptionalW() {
  const [v, setV] = useState<number | null>(42);
  const rows: [string, string, string?][] = [
    ['if let n = v { print(n) } else { print("vacío") }', v != null ? String(v) : 'vacío', v != null ? 'good' : ''],
    ['let r = v ?? 0', 'r = ' + (v ?? 0), 'good'],
    ['let d = v.map { $0 * 2 }', 'd = ' + (v != null ? `Optional(${v * 2})` : 'nil')],
    ['guard let n = v else { return }', v != null ? 'continúa ✔' : 'return (sale)', v != null ? 'good' : ''],
    ['let f = v!', v != null ? 'f = 42' : '💥 Fatal error: Unexpectedly found nil', v != null ? 'good' : 'crash'],
  ];
  return (
    <>
      <WTitle t="La caja de opcionales" sub="Cambia el contenido de `let v: Int?` y observa cada técnica." />
      <div className="w-row">
        <div className="w-col">
          <div className={`optbox ${v != null ? 'has' : 'nil'}`}>{v != null ? 'Optional(42)' : 'nil'}</div>
          <div className="row-btns">
            <button className="btn sm" onClick={() => setV(42)}>🎁 Poner 42</button>
            <button className="btn alt sm" onClick={() => setV(null)}>🕳️ Poner nil</button>
          </div>
        </div>
        <div className="w-col">{rows.map(([c, o, cls], i) => <div key={i} className="res"><code>{c}</code><span className={`out ${cls ?? ''}`}>{o}</span></div>)}</div>
      </div>
    </>
  );
}

/* ---------------- Struct vs Class ---------------- */
export function CopyW() {
  const [mode, setMode] = useState<'struct' | 'class'>('struct'); const [ran, setRan] = useState(false);
  const card = (name: string, pts: number, hot: boolean) => (
    <div className={`obj${hot ? ' leak' : ''}`} style={{ minWidth: 140 }}><div className="muted" style={{ fontSize: '.8rem' }}>{name}</div><div style={{ fontSize: '1.8rem' }}>⚽ {pts}</div><div className="muted" style={{ fontSize: '.75rem' }}>puntos</div></div>
  );
  const code = `${mode === 'struct' ? 'struct' : 'final class'} Jugador { var puntos: Int }\nvar a = Jugador(puntos: 10)\n${mode === 'struct' ? 'var' : 'let'} b = a\n${ran ? 'b.puntos = 99\n' : ''}print(a.puntos)   // → ${ran ? (mode === 'struct' ? '10  (a no cambió)' : '99  (¡a cambió también!)') : '10'}`;
  return (
    <>
      <WTitle t="Copia vs referencia" sub="Ejecuta `b.puntos = 99` y mira qué le pasa a `a`." />
      <Seg opts={[['struct', 'struct'], ['class', 'class']]} value={mode} onChange={m => { setMode(m); setRan(false); }} />
      <div style={{ margin: '14px 0', display: 'flex', gap: 30, flexWrap: 'wrap', alignItems: 'center', minHeight: 130 }}>
        {mode === 'struct'
          ? <><div><div className="muted" style={{ marginBottom: 6 }}>a →</div>{card('copia 1', 10, false)}</div><div><div className="muted" style={{ marginBottom: 6 }}>b →</div>{card('copia 2', ran ? 99 : 10, ran)}</div></>
          : <div style={{ textAlign: 'center' }}><span className="ref">a</span> <span className="ref">b</span><div style={{ margin: 6, fontSize: '1.4rem' }}>⬇ ⬇</div>{card('UN solo objeto', ran ? 99 : 10, ran)}</div>}
      </div>
      <CodeBlock code={code} title="Playground" lang="swift" />
      <div className="row-btns"><button className="btn sm" onClick={() => setRan(true)}>▶ b.puntos = 99</button><button className="btn alt sm" onClick={() => setRan(false)}>↺ Reiniciar</button></div>
    </>
  );
}

/* ---------------- ARC ---------------- */
interface RefT { name: string; weak: boolean; nil: boolean }
interface ArcState { refs: RefT[]; alive: boolean; log: string[]; n: number }
const arcInit = (): ArcState => ({ refs: [{ name: 'a', weak: false, nil: false }], alive: true, log: ['var a: Perro? = Perro()   // strong = 1'], n: 1 });
const strongOf = (rs: RefT[]) => rs.filter(r => !r.weak && !r.nil).length;
const NAMES = 'abcdefghijk';

export function ArcW() {
  const [s, setS] = useState<ArcState>(arcInit);
  const [mode, setMode] = useState<'strong' | 'weak'>('strong'); const [dropped, setDropped] = useState(false);
  const add = (weak: boolean) => setS(p => {
    if (!p.alive) return p;
    const nm = NAMES[p.n % NAMES.length]; const refs = [...p.refs, { name: nm, weak, nil: false }];
    return { ...p, refs, n: p.n + 1, log: [...p.log, weak ? `weak var ${nm} = a   // strong sigue = ${strongOf(refs)}` : `var ${nm} = a   // strong = ${strongOf(refs)}`] };
  });
  const drop = (idx: number) => setS(p => {
    const r = p.refs[idx]; if (r.nil || !p.alive) return p;
    const refs = p.refs.map((x, k): RefT => (k === idx ? { ...x, nil: true } : x)); const log = [...p.log, `${r.name} = nil   // strong = ${strongOf(refs)}`];
    let alive: boolean = p.alive;
    if (!r.weak && strongOf(refs) === 0) { alive = false; log.push('🗑️ deinit → "Perro liberado". Las weak ahora son nil.'); }
    return { ...p, refs, alive, log };
  });
  const leak = dropped && mode === 'strong', freed = dropped && mode === 'weak'; const cls = freed ? 'dead' : leak ? 'leak' : '';
  return (
    <>
      <WTitle t="Contador de referencias (ARC)" sub="Crea y suelta referencias. Cuando las **fuertes** llegan a 0, el objeto se libera." />
      <div style={{ textAlign: 'center', margin: '10px 0' }}>
        <div className={`obj ${s.alive ? '' : 'dead'}`}>🐶 Perro<div className="muted" style={{ fontSize: '.8rem' }}>{s.alive ? `strong count = ${strongOf(s.refs)}` : 'deinit ✔ liberado'}</div></div>
      </div>
      <div className="muted">Haz clic en una referencia para soltarla (<code>= nil</code>):</div>
      <div className="refs">
        {s.refs.map((r, k) => { const nilled = r.nil || (r.weak && !s.alive); return <button key={k} className={`ref${r.weak ? ' weak' : ''}${nilled ? ' nilled' : ''}`} onClick={() => drop(k)}>{r.weak ? 'weak ' : 'strong '}{r.name}{nilled ? ' = nil' : ''}</button>; })}
      </div>
      <div className="row-btns">
        <button className="btn sm" onClick={() => add(false)}>➕ Referencia fuerte</button>
        <button className="btn alt sm" onClick={() => add(true)}>🪶 Referencia weak</button>
        <button className="btn alt sm" onClick={() => setS(arcInit())}>↺ Reiniciar</button>
      </div>
      <div className="log">{s.log.map((l, i) => <div key={i}>{l}</div>)}</div>
      <div style={{ marginTop: 22 }}>
        <h3 style={{ margin: '0 0 6px' }}>🔁 Ciclo de retención</h3>
        <p className="muted" style={{ margin: '0 0 8px' }}>Dueño ↔ Perro se referencian entre sí. Elige cómo y luego suelta las variables externas.</p>
        <Seg opts={[['strong', 'ambas strong'], ['weak', 'una weak']]} value={mode} onChange={m => { setMode(m); setDropped(false); }} />
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', margin: '12px 0' }}>
          <div className={`obj ${cls}`}>🧑 Dueño</div>
          <div style={{ fontSize: '.85rem', textAlign: 'center' }} className="muted">→ perro (strong)<br />{mode === 'strong' ? '← dueño (strong)' : <>← dueño (<b style={{ color: '#6bdfff' }}>weak</b>)</>}</div>
          <div className={`obj ${cls}`}>🐶 Perro</div>
        </div>
        <div className={`fb ${leak ? 'bad' : freed ? 'ok' : ''}`}>{leak ? '🧟 FUGA DE MEMORIA: cada uno retiene al otro, el contador nunca llega a 0.' : freed ? '✅ Ambos se liberaron (deinit).' : 'Estado inicial: aún hay variables externas apuntando a los objetos.'}</div>
        <div className="row-btns"><button className="btn sm" onClick={() => setDropped(true)}>🗑️ Soltar variables externas</button><button className="btn alt sm" onClick={() => setDropped(false)}>↺</button></div>
      </div>
    </>
  );
}

/* ---------------- Inyección de dependencias ---------------- */
const IMPLS = {
  real: { n: '🌐 API real', code: 'struct ServicioAPI: UsuarioServicio {\n    func nombre() async throws -> String {\n        try await URLSession.shared.fetchNombre()\n    }\n}', out: ['Petición GET /me … 200 OK', 'vm.titulo = "Hola, Julio"'], ok: true, ctor: 'ServicioAPI()' },
  mock: { n: '🧪 Mock (tests)', code: 'struct ServicioMock: UsuarioServicio {\n    func nombre() async throws -> String { "Usuario de prueba" }\n}', out: ['(sin red, instantáneo)', 'vm.titulo = "Hola, Usuario de prueba"'], ok: true, ctor: 'ServicioMock()' },
  fail: { n: '💥 Servicio que falla', code: 'struct ServicioFalla: UsuarioServicio {\n    func nombre() async throws -> String { throw URLError(.notConnectedToInternet) }\n}', out: ['throw URLError(.notConnectedToInternet)', 'vm.error = "Sin conexión"'], ok: false, ctor: 'ServicioFalla()' },
} as const;
type ImplKey = keyof typeof IMPLS;

export function DependencyW() {
  const [cur, setCur] = useState<ImplKey>('real'); const [ran, setRan] = useState(false);
  const im = IMPLS[cur];
  return (
    <>
      <WTitle t="Cambia la dependencia, no el ViewModel" sub="El mismo `PerfilViewModel` funciona con distintas implementaciones del protocolo." />
      <Seg opts={(Object.keys(IMPLS) as ImplKey[]).map(k => [k, IMPLS[k].n] as [ImplKey, string])} value={cur} onChange={k => { setCur(k); setRan(false); }} />
      <div className="muted"><br />El ViewModel nunca cambia:</div>
      <CodeBlock lang="swift" title="PerfilViewModel.swift" code={'protocol UsuarioServicio { func nombre() async throws -> String }\n\nfinal class PerfilViewModel {\n    private let servicio: UsuarioServicio      // ← abstracción\n    init(servicio: UsuarioServicio) { self.servicio = servicio }\n    func cargar() async { /* usa servicio.nombre() */ }\n}'} />
      <div className="muted"><br />Implementación inyectada:</div>
      <CodeBlock lang="swift" title="Implementación" code={im.code} />
      <div className="row-btns"><button className="btn sm" onClick={() => setRan(true)}>▶ vm.cargar()</button></div>
      <div className="log">{ran ? <><div>$ PerfilViewModel(servicio: {im.ctor}).cargar()</div>{im.out.map((l, i) => <div key={i} style={{ color: im.ok ? '#3ddc97' : '#ff5470' }}>› {l}</div>)}</> : 'Pulsa ▶ para ejecutar…'}</div>
    </>
  );
}

/* ---------------- Copy-on-write ---------------- */
export function CowW() {
  const [stage, setStage] = useState(0);
  const lines = ['var a = [1, 2, 3]', ...(stage >= 1 ? ['var b = a            // no copia: comparten buffer'] : []), ...(stage >= 2 ? ['b.append(4)          // buffer compartido → COPIA ahora'] : [])];
  const notes = ['Un solo dueño: mutar `a` es gratis, sin copias.'.replace(/`/g, ''), '¡Asignar es O(1)! Nadie copió nada todavía.', 'La copia ocurre al escribir, y solo si el buffer es compartido (isKnownUniquelyReferenced == false).'];
  return (
    <>
      <WTitle t="Copy-on-Write de los arrays" sub="Los arrays son structs, pero Swift NO copia el buffer hasta que alguien lo muta." />
      <div style={{ padding: '14px 0' }}>
        {stage === 0 && <><span className="ref">a</span> → <span className="mem">buffer 0xA1 · [1,2,3] · refs: 1</span></>}
        {stage === 1 && <><span className="ref">a</span> <span className="ref">b</span> → <span className="mem">buffer 0xA1 · [1,2,3] · refs: 2</span></>}
        {stage === 2 && <><div><span className="ref">a</span> → <span className="mem">buffer 0xA1 · [1,2,3] · refs: 1</span></div><div style={{ marginTop: 8 }}><span className="ref">b</span> → <span className="mem new">buffer 0xB7 · [1,2,3,4] · refs: 1 (nuevo)</span></div></>}
      </div>
      <div className="fb ok">{notes[stage]}</div>
      <div className="row-btns">
        <button className="btn sm" onClick={() => stage === 0 && setStage(1)}>1️⃣ var b = a</button>
        <button className="btn sm" onClick={() => stage === 1 && setStage(2)}>2️⃣ b.append(4)</button>
        <button className="btn alt sm" onClick={() => setStage(0)}>↺ Reiniciar</button>
      </div>
      <CodeBlock code={lines.join('\n')} title="Playground" lang="swift" />
    </>
  );
}
