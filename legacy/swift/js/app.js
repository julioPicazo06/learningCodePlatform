(function () {
'use strict';

/* ============================================================
   Utilidades
============================================================ */
const $ = (s, e = document) => e.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = s => String(s).replace(/`([^`]+)`/g, (_, c) => '<code>' + esc(c) + '</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
window.SQ = { $, el, esc, rich, shuffle };

/* ============================================================
   Resaltado de sintaxis Swift
============================================================ */
const KW = 'import|let|var|func|class|struct|enum|protocol|extension|actor|init|deinit|return|if|else|guard|switch|case|default|for|while|repeat|in|break|continue|where|throw|throws|rethrows|try|catch|do|defer|async|await|public|private|fileprivate|internal|open|static|final|override|mutating|lazy|weak|unowned|some|any|self|Self|super|nil|true|false|is|as|typealias|associatedtype|inout|subscript|willSet|didSet|convenience|required|indirect|nonisolated|fallthrough';
const RX = new RegExp('(\\/\\/.*$)|("(?:\\\\.|[^"\\\\])*")|(@\\w+|#\\w+)|\\b(' + KW + ')\\b|\\b([A-Z][A-Za-z0-9_]*)\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?)\\b|\\b([a-z_][A-Za-z0-9_]*)(?=\\()', 'gm');
function hl(code, blankFn) {
  let out = '', last = 0, m; RX.lastIndex = 0;
  while ((m = RX.exec(code))) {
    out += esc(code.slice(last, m.index)); last = RX.lastIndex;
    if (m[1]) out += '<span class="c">' + esc(m[1]) + '</span>';
    else if (m[2]) out += '<span class="s">' + esc(m[2]).replace(/\\\(([^)]*)\)/g, '<span class="i">\\($1)</span>') + '</span>';
    else if (m[3]) out += '<span class="a">' + esc(m[3]) + '</span>';
    else if (m[4]) out += '<span class="k">' + m[4] + '</span>';
    else if (m[5]) out += '<span class="t">' + m[5] + '</span>';
    else if (m[6]) out += '<span class="n">' + m[6] + '</span>';
    else if (m[7]) out += '<span class="f">' + m[7] + '</span>';
  }
  out += esc(code.slice(last));
  if (blankFn) out = out.replace(/⟦(\d+)⟧/g, (_, i) => blankFn(+i));
  return out;
}
function codeEl(code, title, lang, blankFn) {
  const w = el('div', 'codewrap');
  const head = el('div', 'ct', '<i></i><i></i><i></i>' + (title ? '<span>' + esc(title) + '</span>' : ''));
  if (!blankFn) {
    const b = el('button', 'copy', 'copiar');
    b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(code); b.textContent = '¡copiado!'; setTimeout(() => b.textContent = 'copiar', 1200); };
    head.appendChild(b);
  }
  w.appendChild(head);
  const pre = el('pre'); const c = el('code');
  c.innerHTML = lang === 'plain' ? esc(code) : hl(code, blankFn);
  pre.appendChild(c); w.appendChild(pre);
  return w;
}
window.SQ.codeEl = codeEl; window.SQ.hl = hl;

/* ============================================================
   Estado, XP, niveles, logros
============================================================ */
const KEY = 'swiftquest.v1';
const newState = () => ({ xp: 0, blocks: {}, lessons: {}, badges: [], streak: 0, last: null, firstTry: 0, bosses: 0 });
let st = (() => { try { return Object.assign(newState(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return newState(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const XP_LEVEL = 150;
const TITLES = ['Aprendiz', 'Explorador', 'Programador', 'Dev Swift', 'Arquitecto', 'Senior', 'Maestro Swift'];
const level = () => Math.floor(st.xp / XP_LEVEL) + 1;
const today = () => new Date().toLocaleDateString('en-CA');
function touchStreak() {
  const t = today(); if (st.last === t) return;
  const y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
  st.streak = st.last === y ? st.streak + 1 : 1; st.last = t;
}
function updateHeader() {
  $('#s-streak').textContent = st.streak;
  $('#s-level').textContent = 'Nv ' + level();
  $('#s-xp').textContent = st.xp + ' XP';
  $('#s-bar').style.width = ((st.xp % XP_LEVEL) / XP_LEVEL * 100) + '%';
}
function toast(msg, cls) { const t = el('div', 'toast ' + (cls || ''), msg); $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3100); }
let sayTimer;
function say(msg) { const s = $('#say'); s.textContent = msg; s.classList.add('show'); clearTimeout(sayTimer); sayTimer = setTimeout(() => s.classList.remove('show'), 3800); }
const GOOD = ['¡Eso es! 🎉', '¡Swift-tástico! 🐦', '¡Cada vez mejor! 🚀', '¡Pura magia de compilador! ✨', '¡Crack! 💪', '¡Perfecto! 🔥'];
const BAD = ['Casi... ¡inténtalo otra vez! 🤏', 'Hmm, repasa la explicación 📖', 'Los errores enseñan más que los aciertos 🧠', '¡Sin miedo, reintenta! 💡'];
const pick = a => a[Math.floor(Math.random() * a.length)];

function addXP(n) {
  const before = level(); touchStreak(); st.xp += n; toast('+' + n + ' XP ⚡');
  if (level() > before) { toast('🎊 ¡Nivel ' + level() + ': ' + TITLES[Math.min(level() - 1, TITLES.length - 1)] + '!'); confetti(); say('¡Subiste de nivel! 🎊'); }
  checkBadges(); save(); updateHeader();
}

const worldKeyList = w => w.lessons.map(l => w.id + '.' + l.id);
const worldDone = w => worldKeyList(w).filter(k => st.lessons[k]).length;
const allDone = () => WORLDS.every(w => worldDone(w) === w.lessons.length);
const BADGES = [
  { id: 'first', e: '🌱', n: 'Primer paso', d: 'Completa tu primera lección', t: () => Object.keys(st.lessons).length >= 1 },
  ...WORLDS.map(w => ({ id: 'w-' + w.id, e: w.emoji, n: 'Conquistador: ' + w.title, d: 'Completa todo el mundo "' + w.title + '"', t: () => worldDone(w) === w.lessons.length })),
  { id: 'lv5', e: '⭐', n: 'Nivel 5', d: 'Llega al nivel 5', t: () => level() >= 5 },
  { id: 'streak3', e: '🔥', n: 'En racha', d: '3 días seguidos aprendiendo', t: () => st.streak >= 3 },
  { id: 'ft10', e: '🎯', n: 'Puntería', d: '10 retos a la primera', t: () => st.firstTry >= 10 },
  { id: 'ft40', e: '🏹', n: 'Francotirador', d: '40 retos a la primera', t: () => st.firstTry >= 40 },
  { id: 'boss', e: '⚔️', n: 'Cazador de jefes', d: 'Supera el Modo Jefe (repaso)', t: () => st.bosses >= 1 },
  { id: 'all', e: '🎓', n: 'Maestro de Swift', d: 'Completa TODOS los mundos', t: () => allDone() },
];
function checkBadges() { BADGES.forEach(b => { if (!st.badges.includes(b.id) && b.t()) { st.badges.push(b.id); toast(b.e + ' Logro: ' + b.n, 'badge-t'); } }); }

const REQ = new Set(['quiz', 'fill', 'order', 'match', 'bug', 'sort', 'cmp', 'chk']);
const reqIdx = l => l.blocks.map((b, i) => REQ.has(b.t) ? i : -1).filter(i => i >= 0);

/* ============================================================
   Confeti
============================================================ */
function confetti() {
  const c = $('#confetti'); const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#ff6a3d', '#7c5cff', '#3ddc97', '#ffc857', '#6bdfff', '#ff7ab2'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 3, s: Math.random() * 8 + 4, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4 }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.6); x.restore(); });
    if (++f < 150) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
  })();
}

/* ============================================================
   Bloques interactivos
============================================================ */
let ctxLesson = null; // {w,l,li,key,refreshDots,onComplete}

function completeBlock(i, firstTry) {
  const k = ctxLesson.key + '#' + i; if (st.blocks[k]) return;
  st.blocks[k] = true; if (firstTry) st.firstTry++;
  addXP(firstTry ? 10 : 5);
  say(pick(GOOD));
  ctxLesson.refreshDots();
  const l = ctxLesson.l;
  if (!st.lessons[ctxLesson.key] && reqIdx(l).every(j => st.blocks[ctxLesson.key + '#' + j])) {
    st.lessons[ctxLesson.key] = true; addXP(25); confetti(); ctxLesson.onComplete();
  }
}
const isDone = i => !!st.blocks[ctxLesson.key + '#' + i];

function bText(b) { const d = el('div', 'block text', b.h); return d; }
function bTip(b) { return el('div', 'block tip', '<b>💡 Tip:</b> ' + rich(b.h)); }
function bWarn(b) { return el('div', 'block warn', '<b>⚠️ Ojo:</b> ' + rich(b.h)); }
function bCode(b) { const d = el('div', 'block'); d.style.padding = '10px'; d.appendChild(codeEl(b.code, b.title, b.lang)); return d; }

function bQuiz(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🎯 Reto</span><h3>' + rich(b.q) + '</h3>';
  if (b.code) box.appendChild(codeEl(b.code, 'Código', null));
  const list = el('div', 'opts'); const why = el('div', 'why', '<b>¿Por qué?</b> ' + rich(b.why || ''));
  let tries = 0, solved = false;
  shuffle(b.opts.map((o, idx) => idx)).forEach(idx => {
    const btn = el('button', 'opt', rich(b.opts[idx]));
    btn.onclick = () => {
      if (solved) return;
      if (idx === b.ans) { solved = true; btn.classList.add('ok'); list.querySelectorAll('.opt').forEach(o => o.classList.add('lock')); why.classList.add('show'); completeBlock(i, tries === 0); }
      else { tries++; btn.classList.add('bad', 'lock'); say(pick(BAD)); }
    };
    list.appendChild(btn);
  });
  box.append(list, why); return box;
}

function bFill(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🧩 Completa el código</span><h3>' + rich(b.prompt) + '</h3>';
  const answers = []; let n = 0;
  const code = b.code.replace(/\[\[([\s\S]*?)\]\]/g, (_, a) => { answers.push(a); return '⟦' + (n++) + '⟧'; });
  box.appendChild(codeEl(code, 'Completa los huecos', null, k => '<button class="blank" data-i="' + k + '"></button>'));
  const chips = shuffle(answers.concat(b.extra || []).map((w, id) => ({ w, id })));
  const vals = Array(answers.length).fill(null);
  const bank = el('div', 'bank'); const fb = el('div', 'fb');
  const blanks = [...box.querySelectorAll('.blank')];
  const chipEls = {};
  chips.forEach(c => { const p = el('button', 'piece', esc(c.w)); chipEls[c.id] = p; p.onclick = () => { const k = vals.indexOf(null); if (k < 0) return; vals[k] = c; sync(); }; bank.appendChild(p); });
  blanks.forEach((bl, k) => bl.onclick = () => { if (vals[k]) { vals[k] = null; sync(); } });
  function sync() {
    blanks.forEach((bl, k) => { bl.textContent = vals[k] ? vals[k].w : ''; bl.classList.toggle('filled', !!vals[k]); bl.classList.remove('ok', 'bad'); });
    chips.forEach(c => chipEls[c.id].classList.toggle('used', vals.some(v => v && v.id === c.id)));
    fb.textContent = ''; fb.className = 'fb';
  }
  let tries = 0, solved = false;
  const check = el('button', 'btn sm', 'Comprobar');
  check.onclick = () => {
    if (solved) return;
    if (vals.includes(null)) { fb.className = 'fb bad'; fb.textContent = 'Faltan huecos por rellenar.'; return; }
    const okAll = vals.every((v, k) => v.w === answers[k]);
    blanks.forEach((bl, k) => bl.classList.add(vals[k].w === answers[k] ? 'ok' : 'bad'));
    if (okAll) { solved = true; fb.className = 'fb ok'; fb.textContent = '¡Correcto! 🎉'; completeBlock(i, tries === 0); }
    else { tries++; fb.className = 'fb bad'; fb.textContent = 'Algo no cuadra, haz clic en un hueco para quitarlo y reintenta.'; say(pick(BAD)); }
  };
  const reset = el('button', 'btn alt sm', 'Reiniciar'); reset.onclick = () => { if (!solved) { vals.fill(null); sync(); } };
  const r = el('div', 'row-btns'); r.append(check, reset, fb);
  box.append(bank, r); return box;
}

function bOrder(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🔀 Ordena</span><h3>' + rich(b.prompt) + '</h3>';
  const items = b.lines.map((t, id) => ({ t, id }));
  let pool = shuffle(items); if (b.lines.length > 1) { let g = 0; while (pool.every((p, k) => p.id === k) && g++ < 10) pool = shuffle(items); }
  let ans = [];
  const poolEl = el('div', 'lines'), ansEl = el('div', 'dropzone'), fb = el('div', 'fb');
  const isCode = b.code !== false;
  const mk = (it, fn) => { const p = el('button', 'piece'); p.innerHTML = isCode ? hl(it.t) : esc(it.t); p.onclick = fn; return p; };
  function render() {
    poolEl.innerHTML = ''; ansEl.innerHTML = '';
    pool.forEach(it => poolEl.appendChild(mk(it, () => { if (solved) return; pool = pool.filter(x => x !== it); ans.push(it); fb.textContent = ''; render(); })));
    ans.forEach(it => ansEl.appendChild(mk(it, () => { if (solved) return; ans = ans.filter(x => x !== it); pool.push(it); fb.textContent = ''; render(); })));
  }
  let tries = 0, solved = false;
  const check = el('button', 'btn sm', 'Comprobar');
  check.onclick = () => {
    if (solved) return;
    if (ans.length !== items.length) { fb.className = 'fb bad'; fb.textContent = 'Usa todas las piezas.'; return; }
    if (ans.every((it, k) => it.id === k)) { solved = true; ansEl.classList.add('ok'); fb.className = 'fb ok'; fb.textContent = '¡Orden perfecto! 🎉'; completeBlock(i, tries === 0); }
    else { tries++; fb.className = 'fb bad'; fb.textContent = 'Ese orden no es el correcto. Revisa y reintenta.'; say(pick(BAD)); }
  };
  const reset = el('button', 'btn alt sm', 'Reiniciar'); reset.onclick = () => { if (!solved) { pool = shuffle(items); ans = []; fb.textContent = ''; render(); } };
  render();
  const r = el('div', 'row-btns'); r.append(check, reset, fb);
  box.append(poolEl, el('div', 'muted', 'Tu respuesta:'), ansEl, r); return box;
}

function bMatch(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🔗 Relaciona</span><h3>' + rich(b.prompt) + '</h3>';
  const grid = el('div', 'match'); const fb = el('div', 'fb');
  const left = b.pairs.map((p, k) => ({ k, t: p[0] })), right = shuffle(b.pairs.map((p, k) => ({ k, t: p[1] })));
  const lcol = el('div'), rcol = el('div'); lcol.style.cssText = rcol.style.cssText = 'display:grid;gap:10px;align-content:start';
  let sel = null, matched = 0, tries = 0;
  left.forEach(it => { const p = el('button', 'piece', rich(it.t)); p.onclick = () => { if (p.classList.contains('ok')) return; if (sel) sel.classList.remove('sel'); sel = p; p.dataset.k = it.k; p.classList.add('sel'); }; lcol.appendChild(p); });
  right.forEach(it => {
    const p = el('button', 'piece', rich(it.t));
    p.onclick = () => {
      if (!sel || p.classList.contains('ok')) return;
      if (+sel.dataset.k === it.k) { sel.classList.remove('sel'); sel.classList.add('ok'); p.classList.add('ok'); sel = null; if (++matched === b.pairs.length) { fb.className = 'fb ok'; fb.textContent = '¡Todo conectado! 🎉'; completeBlock(i, tries === 0); } }
      else { tries++; p.classList.add('bad'); setTimeout(() => p.classList.remove('bad'), 400); say(pick(BAD)); }
    };
    rcol.appendChild(p);
  });
  grid.append(lcol, rcol); box.append(grid, fb); return box;
}


/* ---- Dinámicas avanzadas: bug, sort, cmp, chk ---- */
function bBug(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🐞 Caza el bug</span><h3>' + rich(b.q) + '</h3>';
  const wrap = el('div', 'codewrap'); wrap.appendChild(el('div', 'ct', '<i></i><i></i><i></i><span>Haz clic en la línea con el problema</span>'));
  const pre = el('pre'); pre.style.padding = '8px 0';
  const lines = Array.isArray(b.line) ? b.line : [b.line];
  const why = el('div', 'why', '<b>🔎 El bug:</b> ' + rich(b.why)); let tries = 0, solved = false;
  b.code.split('\n').forEach((ln, k) => {
    const row = el('div', 'bugline'); row.innerHTML = '<span class="ln">' + (k + 1) + '</span><code>' + (hl(ln) || ' ') + '</code>';
    row.onclick = () => {
      if (solved) return;
      if (lines.includes(k + 1)) { solved = true; row.classList.add('ok'); why.classList.add('show'); completeBlock(i, tries === 0); }
      else { tries++; row.classList.add('bad'); setTimeout(() => row.classList.remove('bad'), 500); say(pick(BAD)); }
    };
    pre.appendChild(row);
  });
  wrap.appendChild(pre); box.append(wrap, why); return box;
}

function bSort(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🗂️ Clasifica</span><h3>' + rich(b.prompt) + '</h3><p class="muted" style="margin:0 0 8px">Toca una pieza y luego toca la categoría donde va (toca una pieza colocada para devolverla).</p>';
  const items = shuffle(b.items.map((it, k) => ({ t: it[0], b: it[1], k, at: null, bad: false })));
  let sel = null, tries = 0, solved = false;
  const pool = el('div', 'bank'), grid = el('div', 'buckets'), fb = el('div', 'fb');
  const zones = b.buckets.map((name, bi) => {
    const col = el('div', 'bucket'); col.innerHTML = '<div class="bt">' + rich(name) + '</div>'; const z = el('div', 'bz'); col.appendChild(z);
    col.onclick = e => { if (solved || !sel || e.target.closest('.piece')) return; sel.at = bi; sel = null; render(); };
    grid.appendChild(col); return z;
  });
  function render() {
    pool.innerHTML = ''; zones.forEach(z => z.innerHTML = '');
    items.forEach(it => {
      const p = el('button', 'piece' + (sel === it ? ' sel' : '') + (it.bad ? ' bad' : ''), rich(it.t));
      p.onclick = () => { if (solved) return; if (it.at !== null) { it.at = null; sel = null; } else sel = sel === it ? null : it; render(); };
      (it.at === null ? pool : zones[it.at]).appendChild(p);
    });
    items.forEach(x => x.bad = false);
  }
  const check = el('button', 'btn sm', 'Comprobar');
  check.onclick = () => {
    if (solved) return;
    if (items.some(x => x.at === null)) { fb.className = 'fb bad'; fb.textContent = 'Clasifica todas las piezas.'; return; }
    const wrong = items.filter(x => x.at !== x.b);
    if (!wrong.length) { solved = true; fb.className = 'fb ok'; fb.textContent = '¡Todo en su sitio! 🎉'; completeBlock(i, tries === 0); }
    else { tries++; wrong.forEach(x => x.bad = true); fb.className = 'fb bad'; fb.textContent = wrong.length + ' pieza(s) en la categoría equivocada; vuelven al montón.'; render(); wrong.forEach(x => x.at = null); setTimeout(render, 900); say(pick(BAD)); }
  };
  render(); const r = el('div', 'row-btns'); r.append(check, fb);
  box.append(pool, grid, r); return box;
}

function bCmp(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🔍 Code review</span><h3>' + rich(b.prompt) + '</h3>';
  const grid = el('div', 'cmp'); const why = el('div', 'why', '<b>👀 Veredicto:</b> ' + rich(b.why)); let tries = 0, solved = false;
  shuffle([{ k: 'a', c: b.a }, { k: 'b', c: b.b }]).forEach((o, n) => {
    const col = el('div'); col.appendChild(codeEl(o.c, 'Opción ' + (n ? 'B' : 'A'), null));
    const btn = el('button', 'opt', 'Elegir la opción ' + (n ? 'B' : 'A')); btn.style.marginTop = '8px'; btn.style.width = '100%';
    btn.onclick = () => {
      if (solved) return;
      if (o.k === b.ans) { solved = true; btn.classList.add('ok'); grid.querySelectorAll('.opt').forEach(x => x.classList.add('lock')); why.classList.add('show'); completeBlock(i, tries === 0); }
      else { tries++; btn.classList.add('bad', 'lock'); say(pick(BAD)); }
    };
    col.appendChild(btn); grid.appendChild(col);
  });
  box.append(grid, why); return box;
}

function bChk(b, i) {
  const box = el('div', 'block' + (isDone(i) ? ' done' : ''));
  box.innerHTML = '<span class="tag">🛠️ Misión práctica</span><h3>' + rich(b.prompt) + '</h3><p class="muted" style="margin:0 0 8px">Hazlo en Xcode y marca cada paso cuando lo termines.</p>';
  const list = el('div', 'checklist'); const k0 = ctxLesson.key + '#' + i + ':'; const all = () => b.items.every((_, n) => st.blocks[k0 + n]);
  b.items.forEach((t, n) => {
    const lab = el('label', 'ck' + (st.blocks[k0 + n] ? ' on' : '')); const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!st.blocks[k0 + n];
    lab.append(cb, el('span', '', rich(t)));
    cb.onchange = () => { if (cb.checked) st.blocks[k0 + n] = true; else delete st.blocks[k0 + n]; lab.classList.toggle('on', cb.checked); save(); if (all() && !isDone(i)) { box.classList.add('done'); completeBlock(i, true); } };
    list.appendChild(lab);
  });
  box.appendChild(list); return box;
}

/* ---- Diagramas de arquitectura ---- */
const redraws = [];
function bArch(b) {
  const D = ARCH[b.id]; const box = el('div', 'block');
  box.innerHTML = '<span class="tag">🧭 Diagrama interactivo</span><h3>' + esc(D.title) + '</h3><p class="muted" style="margin:0 0 10px">Haz clic en cada pieza para ver qué hace (y qué NO debe hacer). Pulsa ▶ para ver el flujo paso a paso.</p>';
  const wrap = el('div', 'arch-wrap'), stage = el('div', 'stage'); wrap.appendChild(stage);
  const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg'); stage.appendChild(svg);
  const nodeEls = {};
  D.nodes.forEach(n => {
    const d = el('button', 'an', '<span class="e">' + n.e + '</span>' + esc(n.l) + (n.sub ? '<small>' + esc(n.sub) + '</small>' : ''));
    d.style.left = n.x + '%'; d.style.top = n.y + '%'; d.style.setProperty('--c', n.c); nodeEls[n.id] = d; stage.appendChild(d);
    d.onclick = () => showDetail(n);
  });
  const detail = el('div', 'detail'); const caption = el('div', 'caption', D.intro || 'Pulsa ▶ para ver el recorrido de una acción del usuario.');
  function showDetail(n) {
    Object.values(nodeEls).forEach(x => x.classList.remove('sel')); nodeEls[n.id].classList.add('sel');
    detail.className = 'detail show';
    detail.innerHTML = '<h4>' + n.e + ' ' + esc(n.l) + '</h4><div>' + rich(n.role) + '</div><div class="cols"><div class="yes"><b>✅ Hace</b><ul>' + n.does.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul></div><div class="no"><b>🚫 Nunca debe</b><ul>' + n.never.map(x => '<li>' + rich(x) + '</li>').join('') + '</ul></div></div>';
    if (n.code) detail.appendChild(codeEl(n.code, n.file || '', null));
  }
  let edgeEls = [];
  function draw() {
    svg.innerHTML = ''; edgeEls = [];
    const sr = stage.getBoundingClientRect(); if (!sr.width) return;
    svg.setAttribute('viewBox', '0 0 ' + sr.width + ' ' + sr.height);
    svg.innerHTML = '<defs><marker id="ah' + b.id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7a86c4"/></marker><marker id="aha' + b.id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff6a3d"/></marker></defs>';
    const rect = {}; D.nodes.forEach(n => { const r = nodeEls[n.id].getBoundingClientRect(); rect[n.id] = { cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2, hw: r.width / 2, hh: r.height / 2 }; });
    D.edges.forEach((e, k) => {
      const a = rect[e.from], c = rect[e.to]; let dx = c.cx - a.cx, dy = c.cy - a.cy; const len = Math.hypot(dx, dy) || 1; const ux = dx / len, uy = dy / len; const nx = -uy, ny = ux;
      const rev = D.edges.some(o => o.from === e.to && o.to === e.from); const off = rev ? 13 : 0;
      const dist = (r) => Math.min(ux ? r.hw / Math.abs(ux) : 1e9, uy ? r.hh / Math.abs(uy) : 1e9);
      const x1 = a.cx + nx * off + ux * (dist(a) + 4), y1 = a.cy + ny * off + uy * (dist(a) + 4);
      const x2 = c.cx + nx * off - ux * (dist(c) + 8), y2 = c.cy + ny * off - uy * (dist(c) + 8);
      const p = document.createElementNS(svgNS, 'path'); const d = 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
      p.setAttribute('d', d); p.setAttribute('class', 'edge' + (e.dash ? ' dash' : '')); p.setAttribute('marker-end', 'url(#ah' + b.id + ')'); svg.appendChild(p);
      const t = document.createElementNS(svgNS, 'text'); t.setAttribute('class', 'elabel'); t.setAttribute('text-anchor', 'middle');
      if (Math.abs(nx) > 0.6) { t.setAttribute('text-anchor', nx > 0 ? 'start' : 'end'); t.setAttribute('x', (x1 + x2) / 2 + nx * 8); t.setAttribute('y', (y1 + y2) / 2 + 4); }
      else { t.setAttribute('x', (x1 + x2) / 2 + nx * (rev ? 12 : 11)); t.setAttribute('y', (y1 + y2) / 2 + ny * (rev ? 12 : 11) + 4); }
      t.textContent = (k + 1) + '. ' + e.l; svg.appendChild(t);
      edgeEls.push({ p, t, d });
    });
  }
  redraws.push(draw);
  let timer = null, step = -1;
  function activate(k) {
    if (!edgeEls.length) draw();
    if (!edgeEls.length) return;
    edgeEls.forEach((x, j) => { x.p.classList.toggle('act', j === k); x.t.classList.toggle('act', j === k); x.p.setAttribute('marker-end', 'url(#' + (j === k ? 'aha' : 'ah') + b.id + ')'); const old = x.dot; if (old) { old.remove(); x.dot = null; } });
    if (k < 0) return; const e = D.edges[k], x = edgeEls[k];
    const dot = document.createElementNS(svgNS, 'circle'); dot.setAttribute('r', 6); dot.setAttribute('fill', '#ffd2c2');
    const am = document.createElementNS(svgNS, 'animateMotion'); am.setAttribute('dur', '0.9s'); am.setAttribute('repeatCount', 'indefinite'); am.setAttribute('path', x.d); dot.appendChild(am); svg.appendChild(dot); x.dot = dot;
    caption.innerHTML = '<b>Paso ' + (k + 1) + '/' + D.edges.length + ':</b> ' + rich(e.desc);
    [e.from, e.to].forEach(id => { const n = nodeEls[id]; n.classList.remove('pulse'); void n.offsetWidth; n.classList.add('pulse'); });
  }
  const play = el('button', 'btn sm', '▶ Ver flujo'), nextB = el('button', 'btn alt sm', 'Paso ⏭'), stop = el('button', 'btn alt sm', '⏹ Reiniciar');
  function halt() { clearInterval(timer); timer = null; play.textContent = '▶ Ver flujo'; }
  play.onclick = () => {
    if (timer) { halt(); return; }
    play.textContent = '⏸ Pausar';
    timer = setInterval(() => { step = (step + 1) % (D.edges.length + 1); if (step === D.edges.length) { activate(-1); caption.innerHTML = '🔁 <b>Fin del ciclo.</b> ' + rich(D.end || 'Y vuelve a empezar con la siguiente acción.'); step = -1; halt(); } else activate(step); }, 2600);
    step = (step + 1) % (D.edges.length + 1); activate(step);
  };
  nextB.onclick = () => { halt(); step = (step + 1) % D.edges.length; activate(step); };
  stop.onclick = () => { halt(); step = -1; activate(-1); caption.innerHTML = D.intro || ''; };
  const bar = el('div', 'arch-bar'); bar.append(play, nextB, stop, caption);
  box.append(wrap, bar, detail);
  requestAnimationFrame(draw);
  if (D.note) box.appendChild(el('div', 'muted', rich(D.note)));
  return box;
}
window.addEventListener('resize', () => redraws.forEach(f => f()));

function bWidget(b) {
  const box = el('div', 'block');
  const W = WIDGETS[b.name]; W.build(box);
  return box;
}

const BLOCKS = { text: bText, tip: bTip, warn: bWarn, code: bCode, quiz: bQuiz, fill: bFill, order: bOrder, match: bMatch, arch: bArch, widget: bWidget, bug: bBug, sort: bSort, cmp: bCmp, chk: bChk };

/* ============================================================
   Vistas
============================================================ */
const app = $('#app');
const wById = id => WORLDS.find(w => w.id === id);
function nextLesson() {
  for (const w of WORLDS) for (let i = 0; i < w.lessons.length; i++) if (!st.lessons[w.id + '.' + w.lessons[i].id]) return { w, i };
  return null;
}
const lessonHref = (w, i) => '#/l/' + w.id + '/' + i;

function viewHome() {
  const nx = nextLesson(); const total = WORLDS.reduce((a, w) => a + w.lessons.length, 0); const done = Object.keys(st.lessons).length;
  app.innerHTML = '';
  const hero = el('section', 'hero');
  hero.innerHTML = '<div><h1>Aprende <em>Swift</em><br>jugando 🎮</h1><p>Desde <code>let</code> y <code>var</code> hasta <b>MVC, MVVM, MMVC y VIPER</b>, pasando por Swift 6, SwiftUI avanzado, librerías externas, Clean, modularización y un <b>proyecto final</b>. Retos, caza de bugs, code reviews, diagramas animados, simuladores y Modo Jefe. Todo en modo oscuro 🌙.</p></div><div class="mascot">🐦</div>';
  const cta = el('div'); cta.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap';
  if (nx) cta.appendChild(el('a', 'btn', (done ? '▶ Continuar: ' : '🚀 Empezar: ') + esc(nx.w.lessons[nx.i].title))).href = lessonHref(nx.w, nx.i);
  else cta.appendChild(el('a', 'btn', '🎓 ¡Lo completaste todo! Ver logros')).href = '#/perfil';
  cta.appendChild(el('a', 'btn alt', '⚔️ Modo Jefe')).href = '#/repaso';
  hero.firstChild.appendChild(cta); app.appendChild(hero);
  const gs = el('div', 'grid-stats');
  gs.innerHTML = '<div class="stat"><b>' + st.xp + '</b><span>XP total</span></div><div class="stat"><b>' + done + '/' + total + '</b><span>Lecciones</span></div><div class="stat"><b>🔥 ' + st.streak + '</b><span>Días de racha</span></div><div class="stat"><b>' + st.badges.length + '/' + BADGES.length + '</b><span>Logros</span></div>';
  app.appendChild(gs);
  app.appendChild(el('div', 'section-title', '<h2>🗺️ Mapa de mundos</h2><span class="muted">de básico a avanzado</span>'));
  const grid = el('div', 'worlds');
  WORLDS.forEach((w, n) => {
    const d = worldDone(w), p = Math.round(d / w.lessons.length * 100);
    const a = el('a', 'world', '<span class="lvl">' + esc(w.level) + '</span><span class="em">' + w.emoji + '</span><h3>' + (n + 1) + '. ' + esc(w.title) + '</h3><p>' + esc(w.desc) + '</p><div class="bar"><i style="width:' + p + '%"></i></div><div class="meta"><span>' + d + '/' + w.lessons.length + ' lecciones</span><span>' + p + '%</span></div>');
    a.href = '#/w/' + w.id; a.style.setProperty('--c', w.color); grid.appendChild(a);
  });
  app.appendChild(grid);
  const hint = el('div', 'block'); hint.style.marginTop = '30px';
  hint.innerHTML = '<h3>🧭 Cómo funciona</h3><ul style="margin:0;padding-left:1.2em"><li><b>Lee</b> la explicación y el código (con colores tipo Xcode).</li><li><b>Juega</b>: quizzes, completar código, ordenar líneas, relacionar, clasificar, cazar bugs 🐞 y hacer code reviews 🔍.</li><li><b>Experimenta</b> con simuladores (opcionales, ARC, async/await, SwiftUI, DI) y diagramas animados de arquitecturas.</li><li><b>Repasa</b> en el ⚔️ Modo Jefe (10 preguntas, 3 vidas) y completa las misiones prácticas del proyecto final.</li><li><b>Gana XP</b>, sube de nivel, mantén tu racha y desbloquea logros 🏆</li></ul>';
  app.appendChild(hint);
}

function viewWorld(id) {
  const w = wById(id); if (!w) return go('#/');
  app.innerHTML = '';
  app.appendChild(el('div', 'crumbs', '<a href="#/">🗺️ Mapa</a> › ' + esc(w.title)));
  const h = el('div', 'wheader', '<div class="em">' + w.emoji + '</div><div><h1>' + esc(w.title) + '</h1><p>' + esc(w.desc) + '</p></div>'); h.style.setProperty('--c', w.color); app.appendChild(h);
  const path = el('div', 'path');
  w.lessons.forEach((l, i) => {
    const done = st.lessons[w.id + '.' + l.id];
    const a = el('a', 'node' + (done ? ' done' : ''), '<div class="dot">' + (done ? '✓' : (i + 1)) + '</div><div><h3>' + esc(l.title) + '</h3><small>' + reqIdx(l).length + ' retos' + (l.blocks.some(b => b.t === 'arch') ? ' · diagrama' : '') + (l.blocks.some(b => b.t === 'widget') ? ' · simulador' : '') + '</small></div><div class="xp">+' + (reqIdx(l).length * 10 + 25) + ' XP</div>');
    a.href = lessonHref(w, i); a.style.setProperty('--c', w.color); path.appendChild(a);
  });
  app.appendChild(path);
}

function viewLesson(wid, li) {
  const w = wById(wid), l = w && w.lessons[li]; if (!l) return go('#/');
  app.innerHTML = '';
  redraws.length = 0;
  const key = w.id + '.' + l.id;
  app.appendChild(el('div', 'crumbs', '<a href="#/">🗺️ Mapa</a> › <a href="#/w/' + w.id + '">' + w.emoji + ' ' + esc(w.title) + '</a> › Lección ' + (li + 1)));
  app.appendChild(el('div', 'lhead', '<h1>' + esc(l.title) + '</h1>'));
  const dots = el('div', 'dots'); const req = reqIdx(l); req.forEach(() => dots.appendChild(el('i'))); app.appendChild(dots);
  const refreshDots = () => [...dots.children].forEach((d, n) => d.classList.toggle('on', !!st.blocks[key + '#' + req[n]]));
  const nextHref = li + 1 < w.lessons.length ? lessonHref(w, li + 1) : (() => { const n = WORLDS.indexOf(w) + 1; return n < WORLDS.length ? '#/w/' + WORLDS[n].id : '#/perfil'; })();
  const nextLabel = li + 1 < w.lessons.length ? 'Siguiente lección →' : (WORLDS.indexOf(w) + 1 < WORLDS.length ? 'Siguiente mundo →' : '🏆 Ver logros');
  const comp = el('div', 'complete', '<div style="font-size:3rem">🎉</div><h2>¡Lección completada!</h2><p class="muted">Has dominado «' + esc(l.title) + '».</p>');
  const nb = el('a', 'btn', nextLabel); nb.href = nextHref; comp.appendChild(nb); comp.style.display = 'none';
  ctxLesson = { w, l, li, key, refreshDots, onComplete: () => { comp.style.display = ''; comp.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  l.blocks.forEach((b, i) => app.appendChild(BLOCKS[b.t](b, i)));
  if (!req.length) { const done = el('button', 'btn', '✅ Marcar como completada'); done.onclick = () => { if (!st.lessons[key]) { st.lessons[key] = true; addXP(25); confetti(); } ctxLesson.onComplete(); }; app.appendChild(done); }
  app.appendChild(comp);
  if (st.lessons[key]) comp.style.display = '';
  refreshDots();
  const nav = el('div', 'lnav');
  const prev = li > 0 ? el('a', 'btn alt sm', '← Anterior') : el('a', 'btn alt sm', '← Mundo'); prev.href = li > 0 ? lessonHref(w, li - 1) : '#/w/' + w.id;
  const nxt = el('a', 'btn alt sm', nextLabel); nxt.href = nextHref; nav.append(prev, nxt); app.appendChild(nav);
  say('Lección: ' + l.title + ' — ¡tú puedes! 💪');
}


/* ---- Modo Jefe / Repaso ---- */
function viewRepaso() {
  app.innerHTML = '';
  const pool = [];
  WORLDS.forEach(w => w.lessons.forEach(l => l.blocks.forEach(b => { if (b.t === 'quiz') pool.push({ b, key: w.id + '.' + l.id, tag: w.emoji + ' ' + l.title }); })));
  const done = pool.filter(p => st.lessons[p.key]); const src = done.length >= 10 ? done : pool;
  const qs = shuffle(src).slice(0, 10); let idx = 0, hearts = 3, score = 0;
  app.appendChild(el('div', 'wheader', '<div class="em">⚔️</div><div><h1>Modo Jefe</h1><p>10 preguntas al azar de ' + (done.length >= 10 ? 'lo que ya estudiaste' : 'todo el temario') + '. Tienes 3 vidas ❤️. Cada acierto vale 5 XP.</p></div>'));
  const hud = el('div', 'hud'), stage = el('div'); app.append(hud, stage);
  function drawHud() { hud.innerHTML = '<span>' + '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts) + '</span><span class="muted">Pregunta ' + Math.min(idx + 1, qs.length) + '/' + qs.length + '</span><span>🎯 ' + score + '</span>'; }
  function finish() {
    const win = hearts > 0; stage.innerHTML = '';
    const xp = score * 5 + (win && score === qs.length ? 25 : 0);
    if (xp) addXP(xp); if (win) { st.bosses++; confetti(); checkBadges(); save(); }
    const card = el('div', 'complete', '<div style="font-size:3.4rem">' + (win ? '🏆' : '💀') + '</div><h2>' + (win ? '¡Jefe derrotado!' : 'Te quedaste sin vidas') + '</h2><p class="muted">Aciertos: ' + score + '/' + qs.length + ' · +' + xp + ' XP</p>');
    card.style.borderColor = win ? 'var(--ok)' : 'var(--bad)';
    const again = el('a', 'btn', '⚔️ Otra batalla'); again.href = '#/repaso'; again.onclick = () => setTimeout(route, 0); card.appendChild(again); stage.appendChild(card); drawHud();
  }
  function ask() {
    if (idx >= qs.length || hearts <= 0) return finish();
    drawHud(); stage.innerHTML = '';
    const { b, tag } = qs[idx]; const box = el('div', 'block'); box.innerHTML = '<span class="tag">' + esc(tag) + '</span><h3>' + rich(b.q) + '</h3>';
    if (b.code) box.appendChild(codeEl(b.code, 'Código', null));
    const list = el('div', 'opts'); const why = el('div', 'why', '<b>¿Por qué?</b> ' + rich(b.why || '')); let locked = false;
    const next = el('button', 'btn sm', idx + 1 >= qs.length ? 'Ver resultado' : 'Siguiente →'); next.style.display = 'none'; next.style.marginTop = '12px'; next.onclick = () => { idx++; ask(); };
    const btns = shuffle(b.opts.map((o, k) => k)).map(k => { const bt = el('button', 'opt', rich(b.opts[k])); bt.dataset.k = k; list.appendChild(bt); return bt; });
    btns.forEach(bt => bt.onclick = () => {
      if (locked) return; locked = true;
      const good = +bt.dataset.k === b.ans; bt.classList.add(good ? 'ok' : 'bad');
      if (good) { score++; say(pick(GOOD)); } else { hearts--; btns.find(x => +x.dataset.k === b.ans).classList.add('ok'); say(pick(BAD)); }
      btns.forEach(x => x.classList.add('lock')); why.classList.add('show'); next.style.display = ''; drawHud();
    });
    box.append(list, why, next); stage.appendChild(box);
  }
  ask();
}

function viewProfile() {
  app.innerHTML = '';
  const lv = level();
  app.appendChild(el('div', 'wheader', '<div class="em">🏆</div><div><h1>' + TITLES[Math.min(lv - 1, TITLES.length - 1)] + ' · Nivel ' + lv + '</h1><p>' + st.xp + ' XP · racha de ' + st.streak + ' día(s) · ' + st.badges.length + '/' + BADGES.length + ' logros</p></div>'));
  app.appendChild(el('div', 'section-title', '<h2>Logros</h2>'));
  const g = el('div', 'badges');
  BADGES.forEach(b => g.appendChild(el('div', 'badge' + (st.badges.includes(b.id) ? '' : ' locked'), '<span class="e">' + b.e + '</span><b>' + esc(b.n) + '</b><small>' + esc(b.d) + '</small>')));
  app.appendChild(g);
  app.appendChild(el('div', 'section-title', '<h2>Progreso por mundo</h2>'));
  WORLDS.forEach(w => { const p = Math.round(worldDone(w) / w.lessons.length * 100); const r = el('div', 'block', '<b>' + w.emoji + ' ' + esc(w.title) + '</b><div class="bar" style="margin-top:8px;--c:' + w.color + '"><i style="width:' + p + '%"></i></div>'); app.appendChild(r); });
  const rs = el('button', 'btn alt sm', '🗑️ Reiniciar todo el progreso'); rs.onclick = () => { if (confirm('¿Seguro? Se borrará todo tu progreso.')) { st = newState(); save(); updateHeader(); viewProfile(); } };
  app.appendChild(rs);
}

/* ============================================================
   Router
============================================================ */
function go(h) { location.hash = h; }
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  const cur = p[0] === 'perfil' ? 'perfil' : p[0] === 'repaso' ? 'repaso' : 'home';
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === cur));
  if (p[0] === 'w') viewWorld(p[1]);
  else if (p[0] === 'l') viewLesson(p[1], +p[2]);
  else if (p[0] === 'perfil') viewProfile();
  else if (p[0] === 'repaso') viewRepaso();
  else viewHome();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
touchStreakIfNeeded();
function touchStreakIfNeeded() { /* la racha se actualiza al ganar XP */ }
updateHeader(); route();
})();
