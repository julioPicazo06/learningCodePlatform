// Simuladores avanzados (extienden window.WIDGETS)
(function () {
const el = (...a) => window.SQ.el(...a), esc = s => window.SQ.esc(s), codeEl = (...a) => window.SQ.codeEl(...a);
const title = (t, sub) => `<div class="widget-title"><span class="tag" style="margin:0">🎮 Simulador</span><h3>${t}</h3></div>${sub ? `<p class="muted" style="margin:-4px 0 10px">${sub}</p>` : ''}`;
const btn = (t, f, alt) => { const b = el('button', 'btn sm' + (alt ? ' alt' : ''), t); b.onclick = f; return b; };
function slider(label, min, max, step, val, fmt, onchange) {
  const r = el('div', 'slider'); const inp = el('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
  const out = el('code', '', fmt(val)); const lab = el('span', '', label);
  inp.oninput = () => { out.textContent = fmt(+inp.value); onchange(+inp.value); };
  r.append(lab, inp, out); return r;
}

Object.assign(window.WIDGETS, {

/* ---------------- Animaciones spring ---------------- */
spring: { build(box) {
  box.innerHTML = title('Laboratorio de resortes', 'Mueve rigidez y amortiguación y mira cómo cambia la curva de <code>.spring()</code>.');
  let k = 120, c = 10, raf = 0;
  const track = el('div', 'track'), ball = el('div', 'ball'); track.appendChild(ball);
  const cv = el('canvas', 'graph'); cv.width = 800; cv.height = 190;
  const info = el('div', 'fb'), codeBox = el('div');
  box.append(slider('Rigidez (k)', 20, 400, 5, k, v => v, v => { k = v; update(); }), slider('Amortiguación (c)', 1, 40, 0.5, c, v => v, v => { c = v; update(); }), track, cv, info, codeBox);
  const row = el('div', 'row-btns'); row.appendChild(btn('▶ Lanzar bola', () => play())); box.appendChild(row);
  let samples = [];
  function sim() { const dt = 0.004; let x = 0, v = 0; const out = []; for (let t = 0; t < 3; t += dt) { const a = -k * (x - 1) - c * v; v += a * dt; x += v * dt; out.push(x); } return out; }
  function update() {
    samples = sim(); const z = c / (2 * Math.sqrt(k));
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    const y = x => cv.height - 20 - (x + 0.1) / 1.7 * (cv.height - 40);
    g.strokeStyle = '#3a4570'; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, y(1)); g.lineTo(cv.width, y(1)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ff6a3d'; g.lineWidth = 3; g.beginPath(); samples.forEach((x, i) => { const px = i / samples.length * cv.width; i ? g.lineTo(px, y(x)) : g.moveTo(px, y(x)); }); g.stroke();
    g.fillStyle = '#8c95b8'; g.font = '14px sans-serif'; g.fillText('destino = 1.0', 8, y(1) - 6);
    const kind = z < 0.99 ? '🟠 Subamortiguado: rebota antes de asentarse' : z < 1.05 ? '🟢 Crítico: llega rápido sin rebotar' : '🔵 Sobreamortiguado: llega lento y suave';
    info.className = 'fb'; info.innerHTML = `ζ (dampingFraction) = <b>${z.toFixed(2)}</b> · ${kind}`;
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(`.animation(.spring(response: ${(2 * Math.PI / Math.sqrt(k)).toFixed(2)}, dampingFraction: ${Math.min(z, 2).toFixed(2)}), value: posicion)`, 'SwiftUI equivalente'));
  }
  function play() {
    cancelAnimationFrame(raf); const t0 = performance.now(); const W = () => track.clientWidth - 40;
    (function loop(now) { if (!box.isConnected) return; const t = (now - t0) / 1000; const i = Math.min(Math.floor(t / 0.004), samples.length - 1); ball.style.left = (samples[i] * W()) + 'px'; if (i < samples.length - 1) raf = requestAnimationFrame(loop); })(t0);
  }
  update(); ball.style.left = '0px';
} },

/* ---------------- Reintentos con backoff ---------------- */
backoff: { build(box) {
  box.innerHTML = title('Reintentos con backoff exponencial', 'El servidor falla N veces y luego responde. ¿Tu estrategia sobrevive?');
  let fails = 3, max = 4, base = 1, jitter = true;
  const out = el('div'), codeBox = el('div');
  box.append(slider('Fallos del servidor', 0, 8, 1, fails, v => v, v => fails = v), slider('Reintentos máx.', 0, 6, 1, max, v => v, v => max = v), slider('Espera base (s)', 0.5, 3, 0.5, base, v => v + 's', v => base = v));
  const lab = el('label', 'ck on'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = true; lab.append(cb, el('span', '', 'Añadir <b>jitter</b> aleatorio (evita que todos los clientes reintenten a la vez)')); cb.onchange = () => { jitter = cb.checked; lab.classList.toggle('on', jitter); };
  lab.style.margin = '8px 0'; box.append(lab);
  const r = el('div', 'row-btns'); r.appendChild(btn('▶ Simular petición', run)); box.append(r, out, codeBox);
  function run() {
    out.innerHTML = ''; let t = 0, ok = false; const add = (m, c) => out.appendChild(el('div', 'step ' + (c || ''), m));
    for (let a = 0; a <= max; a++) {
      if (a >= fails) { add(`t = ${t.toFixed(1)}s · intento ${a + 1}: ✅ 200 OK`, 'good'); ok = true; break; }
      add(`t = ${t.toFixed(1)}s · intento ${a + 1}: ❌ 503`, 'bad');
      if (a < max) { let w = Math.min(base * Math.pow(2, a), 30); if (jitter) w += Math.random() * w * 0.3; add(`⏳ espera ${w.toFixed(1)}s (base × 2^${a}${jitter ? ' + jitter' : ''})`); t += w; }
    }
    if (!ok) add('💀 Agotados los reintentos: se muestra el error al usuario (o se encola para luego).', 'bad'); else add(`Éxito tras ${t.toFixed(1)}s de espera acumulada.`, 'good');
  }
  codeBox.appendChild(codeEl(S_BACKOFF, 'Retry.swift'));
  run();
} },

/* ---------------- Estrategias de caché ---------------- */
cache: { build(box) {
  box.innerHTML = title('Estrategias de caché', 'Combina estrategia, conectividad y estado de la caché. ¿Qué ve el usuario?');
  let strat = 'swr', online = true, cached = true; const out = el('div');
  const mkSeg = (opts, get, set) => { const s = el('div', 'seg'); s.style.marginRight = '10px'; s.style.marginBottom = '8px'; opts.forEach(([k, l]) => { const b = el('button', get() === k ? 'on' : '', l); b.onclick = () => { set(k); [...s.children].forEach((c, i) => c.className = opts[i][0] === k ? 'on' : ''); run(); }; s.appendChild(b); }); return s; };
  box.append(
    mkSeg([['net', 'Solo red'], ['cf', 'Cache-first'], ['swr', 'Stale-while-revalidate'], ['nf', 'Network-first + fallback']], () => strat, v => strat = v),
    mkSeg([[true, '📶 Online'], [false, '✈️ Offline']].map(([k, l]) => [String(k), l]), () => String(online), v => online = v === 'true'),
    mkSeg([['true', '💾 Caché con datos'], ['false', '🗑️ Caché vacía']], () => String(cached), v => cached = v === 'true'), out);
  function run() {
    out.innerHTML = ''; const s = (m, c) => out.appendChild(el('div', 'step ' + (c || ''), m)); const NET = online ? 'GET /feed → 200 (~800 ms)' : 'GET /feed → ❌ sin conexión';
    let final;
    if (strat === 'net') { s('Pide a la red: ' + NET); final = online ? ['✅ Datos frescos tras ~800 ms', 'good'] : ['❌ Error y pantalla vacía', 'bad']; }
    else if (strat === 'cf') {
      if (cached) { s('Lee la caché (~5 ms)'); final = ['✅ Datos al instante, pero pueden estar desactualizados', 'good']; }
      else { s('Caché vacía → ' + NET); if (online) { s('Guarda respuesta en caché'); final = ['✅ Datos tras ~800 ms (la próxima será instantánea)', 'good']; } else final = ['❌ Error: no hay nada que mostrar', 'bad']; }
    } else if (strat === 'swr') {
      if (cached) { s('Muestra la caché (~5 ms) ⚡'); s('En segundo plano: ' + NET); if (online) { s('Actualiza UI y caché con datos nuevos'); final = ['✅ Instantáneo y se refresca solo: lo mejor de ambos mundos', 'good']; } else final = ['✅ Muestra lo cacheado (avisa "sin conexión")', 'good']; }
      else { s('Sin caché → ' + NET); final = online ? ['✅ Datos tras ~800 ms', 'good'] : ['❌ Error: no hay nada que mostrar', 'bad']; }
    } else { s('Intenta la red primero: ' + NET); if (online) { s('Guarda en caché'); final = ['✅ Datos frescos tras ~800 ms', 'good']; } else if (cached) { s('Fallback → lee la caché'); final = ['✅ Muestra datos cacheados', 'good']; } else final = ['❌ Error: no hay nada que mostrar', 'bad']; }
    s('<b>Resultado:</b> ' + final[0], final[1]);
  }
  run();
} },

/* ---------------- Copy-on-write ---------------- */
cow: { build(box) {
  box.innerHTML = title('Copy-on-Write de los arrays', 'Los arrays son structs, pero Swift NO copia el buffer hasta que alguien lo muta.');
  let stage = 0; const view = el('div'), codeBox = el('div'), note = el('div', 'fb');
  const r = el('div', 'row-btns'); r.append(btn('1️⃣ var b = a', () => { if (stage === 0) { stage = 1; draw(); } }), btn('2️⃣ b.append(4)', () => { if (stage === 1) { stage = 2; draw(); } }), btn('↺ Reiniciar', () => { stage = 0; draw(); }, true));
  box.append(view, note, r, codeBox);
  function draw() {
    const lines = ['var a = [1, 2, 3]'];
    let h = '';
    if (stage === 0) h = '<span class="ref">a</span> → <span class="mem">buffer 0xA1 · [1,2,3] · refs: 1</span>';
    if (stage === 1) { lines.push('var b = a            // no copia: comparten buffer'); h = '<span class="ref">a</span> <span class="ref">b</span> → <span class="mem">buffer 0xA1 · [1,2,3] · refs: 2</span>'; }
    if (stage === 2) { lines.push('var b = a', 'b.append(4)          // buffer compartido → COPIA ahora'); h = '<div><span class="ref">a</span> → <span class="mem">buffer 0xA1 · [1,2,3] · refs: 1</span></div><div style="margin-top:8px"><span class="ref">b</span> → <span class="mem new">buffer 0xB7 · [1,2,3,4] · refs: 1 (nuevo)</span></div>'; }
    view.innerHTML = '<div style="padding:14px 0">' + h + '</div>';
    note.className = 'fb ok'; note.textContent = ['Un solo dueño: mutar `a` es gratis, sin copias.'.replace(/`/g, ''), '¡Asignar es O(1)! Nadie copió nada todavía.', 'La copia ocurre al escribir, y solo si el buffer es compartido (isKnownUniquelyReferenced == false).'][stage];
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(lines.join('\n'), 'Playground'));
  }
  draw();
} },

/* ---------------- TaskGroup y cancelación cooperativa ---------------- */
taskgroup: { build(box) {
  box.innerHTML = title('TaskGroup y cancelación cooperativa', 'Lanza 5 descargas en paralelo y cancela a mitad. ¿Quién respeta la cancelación?');
  const durs = [2, 3, 4, 5, 6]; let coop = true, timer = null;
  const seg = el('div', 'seg'); const b1 = el('button', 'on', 'con checkCancellation()'), b2 = el('button', '', 'sin comprobar cancelación'); seg.append(b1, b2);
  const tl = el('div', 'tl'), info = el('div', 'fb'), codeBox = el('div'); const bars = [];
  box.append(seg, tl); const r = el('div', 'row-btns'); box.append(r, info, codeBox);
  function build() {
    clearInterval(timer); tl.innerHTML = ''; bars.length = 0; info.textContent = ''; info.className = 'fb';
    durs.forEach((d, i) => { const row = el('div', 'tl-row'); row.innerHTML = `<div><code>imagen${i + 1}</code> <span class="muted" style="font-size:.75rem">· ${d}s</span></div>`; const tr = el('div', 'tl-track'); const b = el('div', 'tl-bar'); b.style.background = '#7c5cff'; tr.appendChild(b); row.appendChild(tr); tl.appendChild(row); bars.push(b); });
    codeBox.innerHTML = ''; codeBox.appendChild(codeEl(`await withThrowingTaskGroup(of: Data.self) { group in\n    for url in urls { group.addTask { try await descargar(url) } }\n}\n\nfunc descargar(_ u: URL) async throws -> Data {\n    ${coop ? 'try Task.checkCancellation()   // ✅ coopera' : '// ❌ nunca comprueba la cancelación'}\n    return try await red(u)\n}`, 'TaskGroup.swift'));
  }
  let t = 0, cancelledAt = null;
  function run() {
    build(); t = 0; cancelledAt = null;
    timer = setInterval(() => { t += 0.05;
      durs.forEach((d, i) => { let p = t / d; if (cancelledAt != null && coop && t > cancelledAt) p = cancelledAt / d; p = Math.min(p, 1); bars[i].style.width = (p * 100) + '%'; bars[i].style.background = (cancelledAt != null && coop && p < 1) ? '#ff5470' : p >= 1 ? '#3ddc97' : '#7c5cff'; });
      if (t >= 6.2) { clearInterval(timer); info.className = 'fb ' + (cancelledAt != null && !coop ? 'bad' : 'ok'); info.textContent = cancelledAt == null ? '✅ Todas terminaron.' : coop ? '✅ Las tareas pendientes se detuvieron: ahorraste red y batería.' : '⚠️ Cancelaste, pero las tareas siguieron gastando recursos hasta terminar.'; } }, 50);
  }
  r.append(btn('▶ Lanzar', run), btn('✋ group.cancelAll() (a los 2.5s)', () => { if (timer && cancelledAt == null) { cancelledAt = t; info.className = 'fb bad'; info.textContent = '🛑 cancelAll() enviado en t=' + t.toFixed(1) + 's…'; } }, true));
  b1.onclick = () => { coop = true; b1.className = 'on'; b2.className = ''; build(); };
  b2.onclick = () => { coop = false; b2.className = 'on'; b1.className = ''; build(); };
  build();
} },

/* ---------------- Grafo de módulos ---------------- */
modules: { build(box) {
  box.innerHTML = title('Arquitecto de módulos', 'Cada flecha es una dependencia entre paquetes SPM. Activa/desactiva hasta que el grafo sea <b>válido</b>.');
  const rules = ['Sin ciclos', 'Un Feature NO depende de otro Feature', 'Core no depende de Networking, UI ni Features', 'DesignSystem no depende de nadie del proyecto'];
  const edges = [['App', 'FeatureHome', 1], ['App', 'FeatureProfile', 1], ['FeatureHome', 'Core', 1], ['FeatureHome', 'DesignSystem', 1], ['FeatureProfile', 'Core', 1], ['FeatureHome', 'FeatureProfile', 1], ['FeatureProfile', 'FeatureHome', 1], ['Core', 'Networking', 1], ['Networking', 'Core', 0], ['DesignSystem', 'Core', 1], ['FeatureProfile', 'DesignSystem', 0], ['Networking', 'FeatureHome', 0]].map(e => ({ a: e[0], b: e[1], on: !!e[2] }));
  const list = el('div'), status = el('div');
  box.append(list, status);
  const reach = (from, to, seen = new Set()) => { if (from === to) return true; seen.add(from); return edges.filter(e => e.on && e.a === from && !seen.has(e.b)).some(e => reach(e.b, to, seen)); };
  const isFeat = n => n.startsWith('Feature');
  function evaluate() {
    const viol = new Map(); const mark = (e, m) => { viol.set(e, (viol.get(e) || []).concat(m)); };
    edges.filter(e => e.on).forEach(e => {
      if (reach(e.b, e.a)) mark(e, rules[0]);
      if (isFeat(e.a) && isFeat(e.b)) mark(e, rules[1]);
      if (e.a === 'Core' && (e.b === 'Networking' || e.b === 'DesignSystem' || isFeat(e.b))) mark(e, rules[2]);
      if (e.a === 'DesignSystem') mark(e, rules[3]);
    });
    list.innerHTML = '';
    edges.forEach(e => { const v = viol.get(e); const b = el('button', 'edge-btn' + (e.on ? ' on' : '') + (v ? ' viol' : ''), `${e.on ? '☑' : '☐'} ${e.a} → ${e.b}` + (v ? `   ⚠️ ${v[0]}` : '')); b.onclick = () => { e.on = !e.on; evaluate(); }; list.appendChild(b); });
    if (!viol.size) {
      const order = []; const deps = n => edges.filter(e => e.on && e.a === n).map(e => e.b); const vis = new Set();
      const visit = n => { if (vis.has(n)) return; vis.add(n); deps(n).forEach(visit); order.push(n); };
      ['App', 'FeatureHome', 'FeatureProfile', 'Core', 'Networking', 'DesignSystem'].forEach(visit);
      status.innerHTML = `<div class="fb ok" style="margin-top:10px">🎉 Grafo válido. Orden de compilación: <b>${order.join(' → ')}</b>. Cada módulo compila y se testea por separado.</div>`;
    } else status.innerHTML = `<div class="fb bad" style="margin-top:10px">${viol.size} dependencia(s) violan las reglas: ${[...new Set([...viol.values()].flat())].join(' · ')}</div>`;
  }
  evaluate();
} },

});

const S_BACKOFF = `func conReintentos<T>(max: Int = 4, base: Double = 1,
                       _ op: () async throws -> T) async throws -> T {
    var intento = 0
    while true {
        do { return try await op() }
        catch {
            guard intento < max, esReintentable(error) else { throw error }
            let espera = min(base * pow(2, Double(intento)), 30)
            let jitter = Double.random(in: 0...(espera * 0.3))
            try await Task.sleep(for: .seconds(espera + jitter))
            intento += 1
        }
    }
}`;
})();
