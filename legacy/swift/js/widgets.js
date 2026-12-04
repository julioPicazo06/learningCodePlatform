// Mini-simuladores interactivos
(function () {
const el = (...a) => window.SQ.el(...a), esc = s => window.SQ.esc(s), codeEl = (...a) => window.SQ.codeEl(...a);
const title = (e, t, sub) => `<div class="widget-title"><span class="tag" style="margin:0">🎮 Simulador</span><h3>${t}</h3></div>${sub ? `<p class="muted" style="margin:-4px 0 10px">${sub}</p>` : ''}`;
const btn = (t, f, alt) => { const b = el('button', 'btn sm' + (alt ? ' alt' : ''), t); b.onclick = f; return b; };

window.WIDGETS = {

/* ---------------- Opcionales ---------------- */
optional: { build(box) {
  let v = 42;
  box.innerHTML = title(box, 'La caja de opcionales', 'Cambia el contenido de <code>let v: Int?</code> y observa cada técnica.');
  const row = el('div', 'w-row'); const left = el('div', 'w-col'), right = el('div', 'w-col');
  const ob = el('div', 'optbox'); const ctr = el('div', 'row-btns');
  const res = el('div');
  ctr.append(btn('🎁 Poner 42', () => { v = 42; draw(); }), btn('🕳️ Poner nil', () => { v = null; draw(); }, true));
  left.append(ob, ctr); right.append(res); row.append(left, right); box.append(row);
  const rows = [
    ['if let n = v { print(n) } else { print("vacío") }', () => v != null ? [String(v), 'good'] : ['vacío']],
    ['let r = v ?? 0', () => ['r = ' + (v != null ? v : 0), 'good']],
    ['let d = v.map { $0 * 2 }', () => ['d = ' + (v != null ? 'Optional(' + v * 2 + ')' : 'nil')]],
    ['guard let n = v else { return }', () => v != null ? ['continúa ✔', 'good'] : ['return (sale)']],
    ['let f = v!', () => v != null ? ['f = 42', 'good'] : ['💥 Fatal error: Unexpectedly found nil', 'crash']],
  ];
  function draw() {
    ob.className = 'optbox ' + (v != null ? 'has' : 'nil'); ob.textContent = v != null ? 'Optional(42)' : 'nil';
    res.innerHTML = '';
    rows.forEach(r => { const [o, cls] = r[1](); const d = el('div', 'res'); const c = el('code', '', ''); c.textContent = r[0]; d.append(c, el('span', 'out ' + (cls || ''), esc(o))); res.appendChild(d); });
  }
  draw();
} },

/* ---------------- Struct vs Class ---------------- */
copy: { build(box) {
  let mode = 'struct', ran = false;
  box.innerHTML = title(box, 'Copia vs referencia', 'Ejecuta <code>b.puntos = 99</code> y mira qué le pasa a <code>a</code>.');
  const seg = el('div', 'seg'); const bs = el('button', 'on', 'struct'), bc = el('button', '', 'class'); seg.append(bs, bc);
  const view = el('div'); view.style.cssText = 'margin:14px 0;display:flex;gap:30px;flex-wrap:wrap;align-items:center;min-height:130px';
  const codeBox = el('div'); const ctr = el('div', 'row-btns');
  ctr.append(btn('▶ b.puntos = 99', () => { ran = true; draw(); }), btn('↺ Reiniciar', () => { ran = false; draw(); }, true));
  bs.onclick = () => { mode = 'struct'; bs.className = 'on'; bc.className = ''; ran = false; draw(); };
  bc.onclick = () => { mode = 'class'; bc.className = 'on'; bs.className = ''; ran = false; draw(); };
  box.append(seg, view, codeBox, ctr);
  const card = (name, pts, hot) => `<div class="obj${hot ? ' leak' : ''}" style="min-width:140px"><div class="muted" style="font-size:.8rem">${name}</div><div style="font-size:1.8rem">⚽ ${pts}</div><div class="muted" style="font-size:.75rem">puntos</div></div>`;
  function draw() {
    if (mode === 'struct') view.innerHTML = '<div><div class="muted" style="margin-bottom:6px">a →</div>' + card('copia 1', 10, false) + '</div><div><div class="muted" style="margin-bottom:6px">b →</div>' + card('copia 2', ran ? 99 : 10, ran) + '</div>';
    else view.innerHTML = '<div style="text-align:center"><span class="ref">a</span> <span class="ref">b</span><div style="margin:6px;font-size:1.4rem">⬇ ⬇</div>' + card('UN solo objeto', ran ? 99 : 10, ran) + '</div>';
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(`${mode === 'struct' ? 'struct' : 'final class'} Jugador { var puntos: Int }\nvar a = Jugador(puntos: 10)\n${mode === 'struct' ? 'var' : 'let'} b = a\n${ran ? 'b.puntos = 99\n' : ''}print(a.puntos)   // → ${ran ? (mode === 'struct' ? '10  (a no cambió)' : '99  (¡a cambió también!)') : '10'}`, 'Playground'));
  }
  draw();
} },

/* ---------------- ARC ---------------- */
arc: { build(box) {
  box.innerHTML = title(box, 'Contador de referencias (ARC)', 'Crea y suelta referencias. Cuando las <b>fuertes</b> llegan a 0, el objeto se libera.');
  let refs, alive, log, n;
  const reset = () => { refs = [{ name: 'a', weak: false, nil: false }]; alive = true; log = ['var a: Perro? = Perro()   // strong = 1']; n = 1; };
  reset();
  const objWrap = el('div'); objWrap.style.cssText = 'text-align:center;margin:10px 0';
  const refsEl = el('div', 'refs'), logEl = el('div', 'log'); const ctr = el('div', 'row-btns');
  const strong = () => refs.filter(r => !r.weak && !r.nil).length;
  const names = 'abcdefghijk';
  ctr.append(
    btn('➕ Referencia fuerte', () => { if (!alive) return; const nm = names[n++ % names.length]; refs.push({ name: nm, weak: false, nil: false }); log.push(`var ${nm} = a   // strong = ${strong()}`); draw(); }),
    btn('🪶 Referencia weak', () => { if (!alive) return; const nm = names[n++ % names.length]; refs.push({ name: nm, weak: true, nil: false }); log.push(`weak var ${nm} = a   // strong sigue = ${strong()}`); draw(); }, true),
    btn('↺ Reiniciar', () => { reset(); draw(); }, true));
  const cyc = el('div'); cyc.style.marginTop = '22px';
  box.append(objWrap, el('div', 'muted', 'Haz clic en una referencia para soltarla (<code>= nil</code>):'), refsEl, ctr, logEl, cyc);
  function draw() {
    const s = strong();
    objWrap.innerHTML = `<div class="obj ${alive ? '' : 'dead'}">🐶 Perro<div class="muted" style="font-size:.8rem">${alive ? 'strong count = ' + s : 'deinit ✔ liberado'}</div></div>`;
    refsEl.innerHTML = '';
    refs.forEach(r => { const b = el('button', 'ref' + (r.weak ? ' weak' : '') + (r.nil || (r.weak && !alive) ? ' nilled' : ''), (r.weak ? 'weak ' : 'strong ') + r.name + (r.nil || (r.weak && !alive) ? ' = nil' : ''));
      b.onclick = () => { if (r.nil || !alive) return; r.nil = true; log.push(`${r.name} = nil   // strong = ${strong()}`); if (!r.weak && strong() === 0) { alive = false; log.push('🗑️ deinit → "Perro liberado". Las weak ahora son nil.'); } draw(); };
      refsEl.appendChild(b); });
    logEl.innerHTML = log.map(l => '<div>' + esc(l) + '</div>').join(''); logEl.scrollTop = 1e6;
  }
  draw();

  // Ciclo de retención
  let mode = 'strong', dropped = false;
  const cv = el('div'), cc = el('div', 'row-btns');
  cyc.innerHTML = '<h3 style="margin:0 0 6px">🔁 Ciclo de retención</h3><p class="muted" style="margin:0 0 8px">Dueño ↔ Perro se referencian entre sí. Elige cómo y luego suelta las variables externas.</p>';
  const seg = el('div', 'seg'); const b1 = el('button', 'on', 'ambas strong'), b2 = el('button', '', 'una weak'); seg.append(b1, b2);
  b1.onclick = () => { mode = 'strong'; dropped = false; b1.className = 'on'; b2.className = ''; drawC(); };
  b2.onclick = () => { mode = 'weak'; dropped = false; b2.className = 'on'; b1.className = ''; drawC(); };
  cc.append(btn('🗑️ Soltar variables externas', () => { dropped = true; drawC(); }), btn('↺', () => { dropped = false; drawC(); }, true));
  cyc.append(seg, cv, cc);
  function drawC() {
    const leak = dropped && mode === 'strong', freed = dropped && mode === 'weak';
    const cls = freed ? 'dead' : leak ? 'leak' : '';
    cv.innerHTML = `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:12px 0"><div class="obj ${cls}">🧑 Dueño</div><div style="font-size:.85rem;text-align:center" class="muted">→ perro (strong)<br>${mode === 'strong' ? '← dueño (strong)' : '← dueño (<b style="color:#6bdfff">weak</b>)'}</div><div class="obj ${cls}">🐶 Perro</div></div>` +
      `<div class="fb ${leak ? 'bad' : freed ? 'ok' : ''}">${leak ? '🧟 FUGA DE MEMORIA: cada uno retiene al otro, el contador nunca llega a 0.' : freed ? '✅ Ambos se liberaron (deinit).' : 'Estado inicial: aún hay variables externas apuntando a los objetos.'}</div>`;
  }
  drawC();
} },

/* ---------------- async/await ---------------- */
async: { build(box) {
  box.innerHTML = title(box, 'Secuencial vs Paralelo', 'Tres descargas independientes. ¿Cuánto tarda cada estrategia? (tiempo simulado)');
  const tasks = [{ n: 'perfil()', d: 1, c: '#7c5cff' }, { n: 'fotos()', d: 2, c: '#ff6a3d' }, { n: 'posts()', d: 1.5, c: '#3ddc97' }];
  let mode = 'seq', timer = null;
  const seg = el('div', 'seg'); const b1 = el('button', 'on', 'await uno tras otro'), b2 = el('button', '', 'async let (paralelo)'); seg.append(b1, b2);
  const tl = el('div', 'tl'), codeBox = el('div'), foot = el('div', 'row-btns');
  const total = el('span', 'tl-total', 't = 0.0 s');
  box.append(seg, tl, foot, codeBox);
  const SCALE = 4.5; // segundos de la línea de tiempo (secuencial)
  const starts = () => mode === 'seq' ? [0, 1, 3] : [0, 0, 0];
  const end = () => mode === 'seq' ? 4.5 : 2;
  const bars = [];
  function build() {
    tl.innerHTML = ''; bars.length = 0; const st = starts();
    tasks.forEach((t, i) => { const tr = el('div', 'tl-track'); const b = el('div', 'tl-bar'); b.style.background = t.c; b.style.left = (st[i] / SCALE * 100) + '%'; tr.appendChild(b); const row = el('div', 'tl-row'); row.innerHTML = `<div><code>${t.n}</code> <span class="muted" style="font-size:.75rem">· ${t.d}s</span></div>`; row.appendChild(tr); tl.appendChild(row); bars.push(b); });
    total.textContent = 't = 0.0 s';
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(mode === 'seq'
      ? 'let p = try await perfil()   // espera 1s\nlet f = try await fotos()    // espera 2s\nlet x = try await posts()    // espera 1.5s\n// Total ≈ 4.5 s'
      : 'async let p = perfil()\nasync let f = fotos()\nasync let x = posts()\nlet (a, b, c) = try await (p, f, x)\n// Total ≈ 2 s (la más lenta)', 'Código'));
  }
  function run() {
    clearInterval(timer); build(); const st = starts(), E = end(); let t = 0;
    timer = setInterval(() => { t += 0.05;
      tasks.forEach((k, i) => { const p = Math.min(Math.max((t - st[i]) / k.d, 0), 1); bars[i].style.width = (p * k.d / SCALE * 100) + '%'; });
      total.textContent = 't = ' + Math.min(t, E).toFixed(1) + ' s' + (t >= E ? '  ✔ fin' : '');
      if (t >= E) clearInterval(timer); }, 40);
  }
  b1.onclick = () => { mode = 'seq'; b1.className = 'on'; b2.className = ''; clearInterval(timer); build(); };
  b2.onclick = () => { mode = 'par'; b2.className = 'on'; b1.className = ''; clearInterval(timer); build(); };
  foot.append(btn('▶ Ejecutar', run), total);
  build();
} },

/* ---------------- SwiftUI @State ---------------- */
swiftuiState: { build(box) {
  box.innerHTML = title(box, '¿Por qué @State?', 'Una vista es un struct inmutable: solo se redibuja si SwiftUI sabe que el estado cambió.');
  let useState = true, ui = 0, internal = 0, renders = 1;
  const seg = el('div', 'seg'); const b1 = el('button', 'on', '@State var cuenta'), b2 = el('button', '', 'var cuenta (normal)'); seg.append(b1, b2);
  const row = el('div', 'w-row'); row.style.marginTop = '14px';
  const left = el('div', 'w-col'), right = el('div', 'w-col');
  const phone = el('div', 'phone'); const info = el('div', 'fb'); const codeBox = el('div');
  left.append(phone, info); right.append(codeBox); row.append(left, right); box.append(seg, row);
  function draw() {
    phone.innerHTML = `<div class="muted" style="font-size:.8rem">MiVista</div><div class="val">${ui}</div>`;
    const bt = el('button', 'btn sm', '+1'); bt.onclick = () => { internal++; if (useState) { ui = internal; renders++; } draw(); }; phone.appendChild(bt);
    info.className = 'fb ' + (useState ? 'ok' : 'bad');
    info.innerHTML = useState ? `✅ body re-evaluado ${renders} vez(es). La UI sigue al estado.` : `😵 El valor interno es <b>${internal}</b> pero la pantalla no se entera (body nunca se re-evalúa).`;
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(`struct MiVista: View {\n    ${useState ? '@State ' : ''}var cuenta = 0\n    var body: some View {\n        Button("+1") { cuenta += 1 }   ${useState ? '// ✅ dispara redibujado' : '// ❌ no compila: struct inmutable'}\n        Text("\\(cuenta)")\n    }\n}`, 'MiVista.swift'));
  }
  const set = m => { useState = m; internal = 0; ui = 0; renders = 1; b1.className = m ? 'on' : ''; b2.className = m ? '' : 'on'; draw(); };
  b1.onclick = () => set(true); b2.onclick = () => set(false);
  draw();
} },

/* ---------------- Inyección de dependencias ---------------- */
dependency: { build(box) {
  box.innerHTML = title(box, 'Cambia la dependencia, no el ViewModel', 'El mismo <code>PerfilViewModel</code> funciona con distintas implementaciones del protocolo.');
  const impls = {
    real: { n: '🌐 API real', code: 'struct ServicioAPI: UsuarioServicio {\n    func nombre() async throws -> String {\n        try await URLSession.shared.fetchNombre()\n    }\n}', out: () => ['Petición GET /me … 200 OK', 'vm.titulo = "Hola, Julio"'], ok: true },
    mock: { n: '🧪 Mock (tests)', code: 'struct ServicioMock: UsuarioServicio {\n    func nombre() async throws -> String { "Usuario de prueba" }\n}', out: () => ['(sin red, instantáneo)', 'vm.titulo = "Hola, Usuario de prueba"'], ok: true },
    fail: { n: '💥 Servicio que falla', code: 'struct ServicioFalla: UsuarioServicio {\n    func nombre() async throws -> String { throw URLError(.notConnectedToInternet) }\n}', out: () => ['throw URLError(.notConnectedToInternet)', 'vm.error = "Sin conexión"'], ok: false },
  };
  let cur = 'real';
  const seg = el('div', 'seg'); const bs = {};
  Object.keys(impls).forEach(k => { const b = el('button', k === cur ? 'on' : '', impls[k].n); b.onclick = () => { cur = k; Object.values(bs).forEach(x => x.className = ''); b.className = 'on'; draw(); }; bs[k] = b; seg.appendChild(b); });
  const vmCode = codeEl('protocol UsuarioServicio { func nombre() async throws -> String }\n\nfinal class PerfilViewModel {\n    private let servicio: UsuarioServicio      // ← abstracción\n    init(servicio: UsuarioServicio) { self.servicio = servicio }\n    func cargar() async { /* usa servicio.nombre() */ }\n}', 'PerfilViewModel.swift');
  const implBox = el('div'), log = el('div', 'log'); const ctr = el('div', 'row-btns');
  ctr.append(btn('▶ vm.cargar()', () => { const o = impls[cur].out(); log.innerHTML = '<div>$ PerfilViewModel(servicio: ' + esc({ real: 'ServicioAPI()', mock: 'ServicioMock()', fail: 'ServicioFalla()' }[cur]) + ').cargar()</div>' + o.map(l => '<div style="color:' + (impls[cur].ok ? '#3ddc97' : '#ff5470') + '">› ' + esc(l) + '</div>').join(''); }));
  box.append(seg, el('div', 'muted', '<br>El ViewModel nunca cambia:'), vmCode, el('div', 'muted', '<br>Implementación inyectada:'), implBox, ctr, log);
  function draw() { implBox.innerHTML = ''; implBox.appendChild(codeEl(impls[cur].code, 'Implementación')); log.innerHTML = 'Pulsa ▶ para ejecutar…'; }
  draw();
} },

/* ---------------- Asistente de arquitectura ---------------- */
decider: { build(box) {
  box.innerHTML = title(box, 'Asistente: ¿qué arquitectura elijo?');
  const AR = ['MVC', 'MVVM', 'MMVC', 'MVP', 'VIPER', 'Clean', 'TCA'];
  const BLURB = { MVC: 'Simple y nativa de UIKit. Ideal para apps pequeñas; cuidado con el Massive VC.', MVVM: 'El estándar con SwiftUI: binding, testeable y con poco boilerplate.', MMVC: 'MVVM con Controller explícito: orquestación clara y ModelView mínimo.', MVP: 'View pasiva por protocolo: excelente para UIKit y tests.', VIPER: 'Separación máxima para equipos grandes y dominios complejos.', Clean: 'Dominio aislado con casos de uso: perfecta para apps de larga vida.', TCA: 'Estado único y reducers: ideal con SwiftUI y lógica compleja.' };
  const qs = [
    ['Tamaño del equipo', [['1-3 personas', [2, 3, 2, 1, 0, 0, 1]], ['4-10 personas', [1, 3, 3, 2, 1, 2, 2]], ['Más de 10', [0, 2, 2, 2, 3, 3, 2]]]],
    ['Framework de UI', [['SwiftUI', [0, 3, 2, 0, 0, 2, 3]], ['UIKit', [3, 2, 3, 3, 3, 2, 0]], ['Mixto', [1, 3, 3, 2, 2, 3, 1]]]],
    ['Complejidad del negocio', [['Baja (CRUD)', [3, 3, 2, 2, 0, 0, 1]], ['Media', [1, 3, 3, 2, 2, 2, 2]], ['Alta', [0, 1, 2, 1, 3, 3, 3]]]],
    ['Importancia del testing', [['Poca', [3, 1, 1, 0, 0, 0, 0]], ['Importante', [0, 3, 3, 3, 2, 2, 2]], ['Crítica', [0, 1, 2, 2, 3, 3, 3]]]],
    ['Prioridad del proyecto', [['Rapidez de entrega', [3, 3, 2, 1, 0, 0, 0]], ['Equilibrio', [1, 3, 3, 2, 1, 2, 2]], ['Escalabilidad a largo plazo', [0, 1, 2, 2, 3, 3, 3]]]],
  ];
  const ans = Array(qs.length).fill(null); const out = el('div'); out.style.marginTop = '14px';
  qs.forEach((q, qi) => {
    const d = el('div'); d.innerHTML = '<b>' + (qi + 1) + '. ' + q[0] + '</b>'; const seg = el('div', 'seg'); seg.style.cssText = 'margin:6px 0 12px;display:flex;flex-wrap:wrap';
    q[1].forEach((o, oi) => { const b = el('button', '', o[0]); b.onclick = () => { ans[qi] = oi; [...seg.children].forEach((c, k) => c.className = k === oi ? 'on' : ''); show(); }; seg.appendChild(b); });
    d.appendChild(seg); box.appendChild(d);
  });
  box.appendChild(out);
  function show() {
    if (ans.some(a => a == null)) { out.innerHTML = '<span class="muted">Responde las 5 preguntas para ver la recomendación…</span>'; return; }
    const sc = AR.map(() => 0); ans.forEach((a, qi) => qs[qi][1][a][1].forEach((v, i) => sc[i] += v));
    const max = 15, top = AR.map((n, i) => ({ n, s: sc[i] })).sort((a, b) => b.s - a.s);
    out.innerHTML = '<h3>🧙 Recomendación</h3><div class="bars">' + top.map(t => `<div class="brow"><span>${t.n}</span><div class="bar"><i style="width:${t.s / max * 100}%"></i></div><span>${t.s}</span></div>`).join('') + '</div>' +
      `<div class="block tip" style="margin-top:14px"><b>🏅 Tu mejor opción: ${top[0].n}.</b> ${BLURB[top[0].n]}<br><span class="muted">Alternativa: <b>${top[1].n}</b> — ${BLURB[top[1].n]}</span></div>`;
  }
  show();
} },
};
})();
