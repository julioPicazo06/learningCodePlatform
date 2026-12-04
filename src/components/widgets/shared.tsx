import { useEffect, useMemo, useRef, useState } from 'react';
import { CodeBlock } from '../Code';
import { Rich } from '../../lib/rich';
import { byLang, Seg, Slider, WTitle } from './ui';
import type { WidgetProps } from './ui';

/* ---------------- Secuencial vs paralelo ---------------- */
const TASKS = [{ n: 'perfil()', d: 1, c: '#7c5cff' }, { n: 'fotos()', d: 2, c: '#ff6a3d' }, { n: 'posts()', d: 1.5, c: '#3ddc97' }];

export function AsyncW({ lang }: WidgetProps) {
  const [mode, setMode] = useState<'seq' | 'par'>('seq'); const [t, setT] = useState(0); const [running, setRunning] = useState(false);
  const starts = mode === 'seq' ? [0, 1, 3] : [0, 0, 0]; const end = mode === 'seq' ? 4.5 : 2; const SCALE = 4.5;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT(x => { const n = x + 0.05; if (n >= end) { setRunning(false); return end; } return n; }), 40);
    return () => clearInterval(id);
  }, [running, end]);
  const seq = byLang(lang, {
    swift: 'let p = try await perfil()   // espera 1s\nlet f = try await fotos()    // espera 2s\nlet x = try await posts()    // espera 1.5s\n// Total ≈ 4.5 s',
    kotlin: 'val p = perfil()   // suspende 1s\nval f = fotos()    // suspende 2s\nval x = posts()    // suspende 1.5s\n// Total ≈ 4.5 s',
    ts: 'const p = await perfil();   // espera 1s\nconst f = await fotos();    // espera 2s\nconst x = await posts();    // espera 1.5s\n// Total ≈ 4.5 s',
    def: '',
  });
  const par = byLang(lang, {
    swift: 'async let p = perfil()\nasync let f = fotos()\nasync let x = posts()\nlet (a, b, c) = try await (p, f, x)\n// Total ≈ 2 s (la más lenta)',
    kotlin: 'coroutineScope {\n    val p = async { perfil() }\n    val f = async { fotos() }\n    val x = async { posts() }\n    listOf(p, f, x).awaitAll()\n}\n// Total ≈ 2 s (la más lenta)',
    ts: 'const [p, f, x] = await Promise.all([perfil(), fotos(), posts()]);\n// Total ≈ 2 s (la más lenta)',
    def: '',
  });
  const labels = byLang<[string, string]>(lang, { swift: ['await uno tras otro', 'async let (paralelo)'], kotlin: ['uno tras otro', 'async { } (paralelo)'], ts: ['await uno tras otro', 'Promise.all (paralelo)'], def: ['secuencial', 'paralelo'] });
  const switchMode = (m: 'seq' | 'par') => { setMode(m); setRunning(false); setT(0); };
  return (
    <>
      <WTitle t="Secuencial vs Paralelo" sub="Tres descargas independientes. ¿Cuánto tarda cada estrategia? (tiempo simulado)" />
      <Seg opts={[['seq', labels[0]], ['par', labels[1]]]} value={mode} onChange={switchMode} />
      <div className="tl">
        {TASKS.map((k, i) => {
          const p = Math.min(Math.max((t - starts[i]) / k.d, 0), 1);
          return (
            <div key={k.n} className="tl-row"><div><code>{k.n}</code> <span className="muted" style={{ fontSize: '.75rem' }}>· {k.d}s</span></div>
              <div className="tl-track"><div className="tl-bar" style={{ background: k.c, left: `${(starts[i] / SCALE) * 100}%`, width: `${(p * k.d / SCALE) * 100}%` }} /></div></div>
          );
        })}
      </div>
      <div className="row-btns"><button className="btn sm" onClick={() => { setT(0); setRunning(true); }}>▶ Ejecutar</button><span className="tl-total">t = {Math.min(t, end).toFixed(1)} s{t >= end ? '  ✔ fin' : ''}</span></div>
      <CodeBlock code={mode === 'seq' ? seq : par} title="Código" />
    </>
  );
}

/* ---------------- Cancelación cooperativa ---------------- */
const DURS = [2, 3, 4, 5, 6];
export function TaskGroupW({ lang }: WidgetProps) {
  const [coop, setCoop] = useState(true); const [t, setT] = useState(0); const [running, setRunning] = useState(false); const [cancelAt, setCancelAt] = useState<number | null>(null);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT(x => { const n = x + 0.05; if (n >= 6.2) { setRunning(false); return 6.2; } return n; }), 50);
    return () => clearInterval(id);
  }, [running]);
  const reset = (c: boolean) => { setCoop(c); setRunning(false); setT(0); setCancelAt(null); };
  const finished = !running && t >= 6.2;
  const names = byLang<{ yes: string; no: string; btn: string; code: (c: boolean) => string }>(lang, {
    swift: { yes: 'con checkCancellation()', no: 'sin comprobar cancelación', btn: 'group.cancelAll()', code: c => `await withThrowingTaskGroup(of: Data.self) { group in\n    for url in urls { group.addTask { try await descargar(url) } }\n}\n\nfunc descargar(_ u: URL) async throws -> Data {\n    ${c ? 'try Task.checkCancellation()   // ✅ coopera' : '// ❌ nunca comprueba la cancelación'}\n    return try await red(u)\n}` },
    kotlin: { yes: 'con ensureActive()', no: 'sin comprobar cancelación', btn: 'job.cancel()', code: c => `val job = scope.launch {\n    urls.forEach { launch { descargar(it) } }\n}\njob.cancel()\n\nsuspend fun descargar(u: String) {\n    ${c ? 'ensureActive()   // ✅ coopera (delay/withContext también comprueban)' : '// ❌ bucle pesado que nunca comprueba isActive'}\n    red(u)\n}` },
    ts: { yes: 'con signal.aborted', no: 'ignorando la señal', btn: 'controller.abort()', code: c => `const controller = new AbortController();\nawait Promise.all(urls.map(u => descargar(u, controller.signal)));\n\nasync function descargar(u: string, signal: AbortSignal) {\n  ${c ? 'signal.throwIfAborted(); // ✅ coopera' : '// ❌ ignora la señal de cancelación'}\n  return fetch(u${c ? ', { signal }' : ''});\n}` },
    def: { yes: 'coopera', no: 'no coopera', btn: 'cancelar', code: () => '' },
  });
  return (
    <>
      <WTitle t="Cancelación cooperativa" sub="Lanza 5 descargas en paralelo y cancela a mitad. ¿Quién respeta la cancelación?" />
      <Seg opts={[['y', names.yes], ['n', names.no]]} value={coop ? 'y' : 'n'} onChange={v => reset(v === 'y')} />
      <div className="tl">
        {DURS.map((d, i) => {
          let p = t / d; if (cancelAt != null && coop && t > cancelAt) p = cancelAt / d; p = Math.min(p, 1);
          const color = cancelAt != null && coop && p < 1 ? '#ff5470' : p >= 1 ? '#3ddc97' : '#7c5cff';
          return <div key={i} className="tl-row"><div><code>tarea{i + 1}</code> <span className="muted" style={{ fontSize: '.75rem' }}>· {d}s</span></div><div className="tl-track"><div className="tl-bar" style={{ background: color, width: `${p * 100}%` }} /></div></div>;
        })}
      </div>
      <div className="row-btns">
        <button className="btn sm" onClick={() => { setT(0); setCancelAt(null); setRunning(true); }}>▶ Lanzar</button>
        <button className="btn alt sm" onClick={() => { if (running && cancelAt == null) setCancelAt(t); }}>✋ {names.btn}</button>
      </div>
      <div className={`fb ${cancelAt != null && (!coop || !finished) ? 'bad' : 'ok'}`}>
        {cancelAt != null && !finished && `🛑 cancelación enviada en t=${cancelAt.toFixed(1)}s…`}
        {finished && (cancelAt == null ? '✅ Todas terminaron.' : coop ? '✅ Las tareas pendientes se detuvieron: ahorraste red y batería.' : '⚠️ Cancelaste, pero las tareas siguieron gastando recursos hasta terminar.')}
      </div>
      <CodeBlock code={names.code(coop)} title="Código" />
    </>
  );
}

/* ---------------- Variable normal vs estado de UI ---------------- */
export function StateUIW({ lang }: WidgetProps) {
  const [useState_, setUse] = useState(true); const [ui, setUi] = useState(0); const [internal, setInternal] = useState(0); const [renders, setRenders] = useState(1);
  const tap = () => { const n = internal + 1; setInternal(n); if (useState_) { setUi(n); setRenders(r => r + 1); } };
  const set = (m: boolean) => { setUse(m); setInternal(0); setUi(0); setRenders(1); };
  const c = byLang(lang, {
    swift: { a: '@State var cuenta', b: 'var cuenta (normal)', verb: 'body re-evaluado', hit: 'body', code: `struct MiVista: View {\n    ${useState_ ? '@State ' : ''}var cuenta = 0\n    var body: some View {\n        Button("+1") { cuenta += 1 }   ${useState_ ? '// ✅ dispara redibujado' : '// ❌ no compila: struct inmutable'}\n        Text("\\(cuenta)")\n    }\n}` },
    kotlin: { a: 'remember { mutableStateOf }', b: 'var normal', verb: 'recomposición', hit: 'la recomposición', code: `@Composable\nfun MiPantalla() {\n    ${useState_ ? 'var cuenta by remember { mutableIntStateOf(0) }' : 'var cuenta = 0   // se reinicia en cada recomposición'}\n    Column {\n        Text("Cuenta: $cuenta")\n        Button(onClick = { cuenta++ }) { Text("+1") }   ${useState_ ? '// ✅ invalida y recompone' : '// ❌ Compose no se entera'}\n    }\n}` },
    ts: { a: 'useState', b: 'let normal', verb: 'render', hit: 'el render', code: `function Contador() {\n  ${useState_ ? 'const [cuenta, setCuenta] = useState(0);' : 'let cuenta = 0; // se reinicia en cada render'}\n  return (\n    <button onClick={() => ${useState_ ? 'setCuenta(c => c + 1)' : 'cuenta++ /* React no se entera */'}}>\n      Cuenta: {cuenta}\n    </button>\n  );\n}`.replace('{cuenta}\n', '{cuenta}\n') },
    def: { a: 'estado', b: 'variable', verb: 'render', hit: 'el render', code: '' },
  });
  return (
    <>
      <WTitle t="¿Por qué necesitamos estado?" sub="La UI solo se actualiza si el framework sabe que el estado cambió." />
      <Seg opts={[['y', c.a], ['n', c.b]]} value={useState_ ? 'y' : 'n'} onChange={v => set(v === 'y')} />
      <div className="w-row" style={{ marginTop: 14 }}>
        <div className="w-col">
          <div className="phone"><div className="muted" style={{ fontSize: '.8rem' }}>MiVista</div><div className="val">{ui}</div><button className="btn sm" onClick={tap}>+1</button></div>
          <div className={`fb ${useState_ ? 'ok' : 'bad'}`}>{useState_ ? `✅ ${c.verb} ${renders} vez(es). La UI sigue al estado.` : <>😵 El valor interno es <b>{internal}</b> pero la pantalla no se entera ({c.hit} nunca se dispara).</>}</div>
        </div>
        <div className="w-col"><CodeBlock code={c.code} title="Código" /></div>
      </div>
    </>
  );
}

/* ---------------- Springs ---------------- */
export function SpringW({ lang }: WidgetProps) {
  const [k, setK] = useState(120); const [c, setC] = useState(10); const [run, setRun] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null); const track = useRef<HTMLDivElement>(null); const ball = useRef<HTMLDivElement>(null);
  const samples = useMemo(() => { const dt = 0.004; let x = 0, v = 0; const out: number[] = []; for (let t = 0; t < 3; t += dt) { const a = -k * (x - 1) - c * v; v += a * dt; x += v * dt; out.push(x); } return out; }, [k, c]);
  const z = c / (2 * Math.sqrt(k));
  useEffect(() => {
    const cv = canvas.current; const g = cv?.getContext('2d'); if (!cv || !g) return;
    g.clearRect(0, 0, cv.width, cv.height);
    const y = (x: number) => cv.height - 20 - ((x + 0.1) / 1.7) * (cv.height - 40);
    g.strokeStyle = '#3a4570'; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, y(1)); g.lineTo(cv.width, y(1)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ff6a3d'; g.lineWidth = 3; g.beginPath();
    samples.forEach((x, i) => { const px = (i / samples.length) * cv.width; if (i) g.lineTo(px, y(x)); else g.moveTo(px, y(x)); }); g.stroke();
    g.fillStyle = '#8c95b8'; g.font = '14px sans-serif'; g.fillText('destino = 1.0', 8, y(1) - 6);
  }, [samples]);
  useEffect(() => {
    if (!run) return; let raf = 0; const t0 = performance.now();
    const loop = (now: number) => {
      const i = Math.min(Math.floor((now - t0) / 1000 / 0.004), samples.length - 1);
      if (ball.current && track.current) ball.current.style.left = `${samples[i] * (track.current.clientWidth - 40)}px`;
      if (i < samples.length - 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [run, samples]);
  const kind = z < 0.99 ? '🟠 Subamortiguado: rebota antes de asentarse' : z < 1.05 ? '🟢 Crítico: llega rápido sin rebotar' : '🔵 Sobreamortiguado: llega lento y suave';
  const code = byLang(lang, {
    swift: `.animation(.spring(response: ${(2 * Math.PI / Math.sqrt(k)).toFixed(2)}, dampingFraction: ${Math.min(z, 2).toFixed(2)}), value: posicion)`,
    kotlin: `val x by animateFloatAsState(\n    targetValue = destino,\n    animationSpec = spring(dampingRatio = ${Math.min(z, 2).toFixed(2)}f, stiffness = ${k}f),\n)`,
    ts: `<motion.div\n  animate={{ x: destino }}\n  transition={{ type: "spring", stiffness: ${k}, damping: ${c} }}\n/>`,
    def: '',
  });
  return (
    <>
      <WTitle t="Laboratorio de resortes" sub="Mueve rigidez y amortiguación y mira cómo cambia la curva de la animación spring." />
      <Slider label="Rigidez (k)" min={20} max={400} step={5} value={k} onChange={setK} />
      <Slider label="Amortiguación (c)" min={1} max={40} step={0.5} value={c} onChange={setC} />
      <div className="track" ref={track}><div className="ball" ref={ball} style={{ left: 0 }} /></div>
      <canvas className="graph" ref={canvas} width={800} height={190} />
      <div className="fb">ζ (damping ratio) = <b>{z.toFixed(2)}</b> · {kind}</div>
      <CodeBlock code={code} title="Equivalente en tu plataforma" />
      <div className="row-btns"><button className="btn sm" onClick={() => setRun(r => r + 1)}>▶ Lanzar bola</button></div>
    </>
  );
}

/* ---------------- Backoff ---------------- */
export function BackoffW({ lang }: WidgetProps) {
  const [fails, setFails] = useState(3); const [max, setMax] = useState(4); const [base, setBase] = useState(1); const [jitter, setJitter] = useState(true);
  const [steps, setSteps] = useState<{ m: string; c?: string }[]>([]);
  const simulate = () => {
    const out: { m: string; c?: string }[] = []; let t = 0; let ok = false;
    for (let a = 0; a <= max; a++) {
      if (a >= fails) { out.push({ m: `t = ${t.toFixed(1)}s · intento ${a + 1}: ✅ 200 OK`, c: 'good' }); ok = true; break; }
      out.push({ m: `t = ${t.toFixed(1)}s · intento ${a + 1}: ❌ 503`, c: 'bad' });
      if (a < max) { let w = Math.min(base * 2 ** a, 30); if (jitter) w += Math.random() * w * 0.3; out.push({ m: `⏳ espera ${w.toFixed(1)}s (base × 2^${a}${jitter ? ' + jitter' : ''})` }); t += w; }
    }
    out.push(ok ? { m: `Éxito tras ${t.toFixed(1)}s de espera acumulada.`, c: 'good' } : { m: '💀 Agotados los reintentos: se muestra el error al usuario (o se encola para luego).', c: 'bad' });
    setSteps(out);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(simulate, []);
  const code = byLang(lang, {
    swift: `func conReintentos<T>(max: Int = 4, base: Double = 1,\n                       _ op: () async throws -> T) async throws -> T {\n    var intento = 0\n    while true {\n        do { return try await op() }\n        catch {\n            guard intento < max, esReintentable(error) else { throw error }\n            let espera = min(base * pow(2, Double(intento)), 30)\n            let jitter = Double.random(in: 0...(espera * 0.3))\n            try await Task.sleep(for: .seconds(espera + jitter))\n            intento += 1\n        }\n    }\n}`,
    kotlin: `suspend fun <T> conReintentos(max: Int = 4, base: Double = 1.0, op: suspend () -> T): T {\n    var intento = 0\n    while (true) {\n        try { return op() } catch (e: IOException) {\n            if (intento >= max) throw e\n            val espera = minOf(base * 2.0.pow(intento), 30.0)\n            delay(((espera + Random.nextDouble(0.0, espera * 0.3)) * 1000).toLong())\n            intento++\n        }\n    }\n}`,
    ts: `async function conReintentos<T>(op: () => Promise<T>, max = 4, base = 1): Promise<T> {\n  for (let intento = 0; ; intento++) {\n    try { return await op(); }\n    catch (e) {\n      if (intento >= max || !esReintentable(e)) throw e;\n      const espera = Math.min(base * 2 ** intento, 30);\n      await sleep((espera + Math.random() * espera * 0.3) * 1000);\n    }\n  }\n}`,
    def: '',
  });
  return (
    <>
      <WTitle t="Reintentos con backoff exponencial" sub="El servidor falla N veces y luego responde. ¿Tu estrategia sobrevive?" />
      <Slider label="Fallos del servidor" min={0} max={8} step={1} value={fails} onChange={setFails} />
      <Slider label="Reintentos máx." min={0} max={6} step={1} value={max} onChange={setMax} />
      <Slider label="Espera base (s)" min={0.5} max={3} step={0.5} value={base} fmt={v => v + 's'} onChange={setBase} />
      <label className={`ck${jitter ? ' on' : ''}`} style={{ margin: '8px 0' }}><input type="checkbox" checked={jitter} onChange={e => setJitter(e.target.checked)} /><span>Añadir <b>jitter</b> aleatorio (evita que todos los clientes reintenten a la vez)</span></label>
      <div className="row-btns"><button className="btn sm" onClick={simulate}>▶ Simular petición</button></div>
      <div>{steps.map((s, i) => <div key={i} className={`step ${s.c ?? ''}`}>{s.m}</div>)}</div>
      <CodeBlock code={code} title="Código" />
    </>
  );
}

/* ---------------- Estrategias de caché ---------------- */
type Strat = 'net' | 'cf' | 'swr' | 'nf';
export function CacheW() {
  const [strat, setStrat] = useState<Strat>('swr'); const [online, setOnline] = useState(true); const [cached, setCached] = useState(true);
  const NET = online ? 'GET /feed → 200 (~800 ms)' : 'GET /feed → ❌ sin conexión';
  const s: { m: string; c?: string }[] = []; let fin: [string, string];
  if (strat === 'net') { s.push({ m: 'Pide a la red: ' + NET }); fin = online ? ['✅ Datos frescos tras ~800 ms', 'good'] : ['❌ Error y pantalla vacía', 'bad']; }
  else if (strat === 'cf') {
    if (cached) { s.push({ m: 'Lee la caché (~5 ms)' }); fin = ['✅ Datos al instante, pero pueden estar desactualizados', 'good']; }
    else { s.push({ m: 'Caché vacía → ' + NET }); if (online) { s.push({ m: 'Guarda respuesta en caché' }); fin = ['✅ Datos tras ~800 ms (la próxima será instantánea)', 'good']; } else fin = ['❌ Error: no hay nada que mostrar', 'bad']; }
  } else if (strat === 'swr') {
    if (cached) { s.push({ m: 'Muestra la caché (~5 ms) ⚡' }, { m: 'En segundo plano: ' + NET }); if (online) { s.push({ m: 'Actualiza UI y caché con datos nuevos' }); fin = ['✅ Instantáneo y se refresca solo: lo mejor de ambos mundos', 'good']; } else fin = ['✅ Muestra lo cacheado (avisa "sin conexión")', 'good']; }
    else { s.push({ m: 'Sin caché → ' + NET }); fin = online ? ['✅ Datos tras ~800 ms', 'good'] : ['❌ Error: no hay nada que mostrar', 'bad']; }
  } else { s.push({ m: 'Intenta la red primero: ' + NET }); if (online) { s.push({ m: 'Guarda en caché' }); fin = ['✅ Datos frescos tras ~800 ms', 'good']; } else if (cached) { s.push({ m: 'Fallback → lee la caché' }); fin = ['✅ Muestra datos cacheados', 'good']; } else fin = ['❌ Error: no hay nada que mostrar', 'bad']; }
  return (
    <>
      <WTitle t="Estrategias de caché" sub="Combina estrategia, conectividad y estado de la caché. ¿Qué ve el usuario?" />
      <Seg style={{ marginRight: 10, marginBottom: 8 }} opts={[['net', 'Solo red'], ['cf', 'Cache-first'], ['swr', 'Stale-while-revalidate'], ['nf', 'Network-first + fallback']]} value={strat} onChange={setStrat} />
      <Seg style={{ marginRight: 10, marginBottom: 8 }} opts={[['t', '📶 Online'], ['f', '✈️ Offline']]} value={online ? 't' : 'f'} onChange={v => setOnline(v === 't')} />
      <Seg style={{ marginBottom: 8 }} opts={[['t', '💾 Caché con datos'], ['f', '🗑️ Caché vacía']]} value={cached ? 't' : 'f'} onChange={v => setCached(v === 't')} />
      <div>{s.map((x, i) => <div key={i} className="step">{x.m}</div>)}<div className={`step ${fin[1]}`}><Rich s={'**Resultado:** ' + fin[0]} /></div></div>
    </>
  );
}

/* ---------------- Grafo de módulos ---------------- */
interface Edge { a: string; b: string; on: boolean }
const RULES = ['Sin ciclos', 'Un Feature NO depende de otro Feature', 'Core no depende de Networking, UI ni Features', 'DesignSystem no depende de nadie del proyecto'];
const INIT_EDGES: Edge[] = [['App', 'FeatureHome', 1], ['App', 'FeatureProfile', 1], ['FeatureHome', 'Core', 1], ['FeatureHome', 'DesignSystem', 1], ['FeatureProfile', 'Core', 1], ['FeatureHome', 'FeatureProfile', 1], ['FeatureProfile', 'FeatureHome', 1], ['Core', 'Networking', 1], ['Networking', 'Core', 0], ['DesignSystem', 'Core', 1], ['FeatureProfile', 'DesignSystem', 0], ['Networking', 'FeatureHome', 0]].map(e => ({ a: e[0] as string, b: e[1] as string, on: !!e[2] }));

export function ModulesW() {
  const [edges, setEdges] = useState<Edge[]>(INIT_EDGES);
  const on = edges.filter(e => e.on);
  const reach = (from: string, to: string, seen = new Set<string>()): boolean => {
    if (from === to) return true; seen.add(from);
    return on.filter(e => e.a === from && !seen.has(e.b)).some(e => reach(e.b, to, seen));
  };
  const isFeat = (n: string) => n.startsWith('Feature');
  const viol = new Map<Edge, string[]>();
  on.forEach(e => {
    const m: string[] = [];
    if (reach(e.b, e.a)) m.push(RULES[0]);
    if (isFeat(e.a) && isFeat(e.b)) m.push(RULES[1]);
    if (e.a === 'Core' && (e.b === 'Networking' || e.b === 'DesignSystem' || isFeat(e.b))) m.push(RULES[2]);
    if (e.a === 'DesignSystem') m.push(RULES[3]);
    if (m.length) viol.set(e, m);
  });
  const order: string[] = [];
  if (!viol.size) { const seen = new Set<string>(); const visit = (n: string) => { if (seen.has(n)) return; seen.add(n); on.filter(e => e.a === n).forEach(e => visit(e.b)); order.push(n); }; ['App', 'FeatureHome', 'FeatureProfile', 'Core', 'Networking', 'DesignSystem'].forEach(visit); }
  return (
    <>
      <WTitle t="Arquitecto de módulos" sub="Cada flecha es una dependencia entre paquetes/módulos. Activa/desactiva hasta que el grafo sea **válido**." />
      <div>{edges.map((e, i) => { const v = viol.get(e); return <button key={i} className={`edge-btn${e.on ? ' on' : ''}${v ? ' viol' : ''}`} onClick={() => setEdges(a => a.map((x, k) => (k === i ? { ...x, on: !x.on } : x)))}>{e.on ? '☑' : '☐'} {e.a} → {e.b}{v ? `   ⚠️ ${v[0]}` : ''}</button>; })}</div>
      {!viol.size
        ? <div className="fb ok" style={{ marginTop: 10 }}>🎉 Grafo válido. Orden de compilación: <b>{order.join(' → ')}</b>. Cada módulo compila y se testea por separado.</div>
        : <div className="fb bad" style={{ marginTop: 10 }}>{viol.size} dependencia(s) violan las reglas: {[...new Set([...viol.values()].flat())].join(' · ')}</div>}
    </>
  );
}
