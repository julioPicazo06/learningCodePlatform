// Helpers para escribir contenido de forma compacta.
window.WORLDS = [];
window.S = String.raw; // para código Swift con \( ) sin escapar

window.T    = h => ({ t: 'text', h });
window.TIP  = h => ({ t: 'tip', h });
window.WARN = h => ({ t: 'warn', h });
window.C    = (code, title, lang) => ({ t: 'code', code: code.replace(/^\n/, '').replace(/\s+$/, ''), title, lang });
window.Q    = (q, opts, ans, why, code) => ({ t: 'quiz', q, opts, ans, why, code: code && code.replace(/^\n/, '').replace(/\s+$/, '') });
// Fill: usa [[respuesta]] para marcar huecos. extra = distractores
window.F    = (prompt, code, extra = []) => ({ t: 'fill', prompt, code: code.replace(/^\n/, '').replace(/\s+$/, ''), extra });
window.O    = (prompt, lines, code = true) => ({ t: 'order', prompt, lines, code });
window.M    = (prompt, pairs) => ({ t: 'match', prompt, pairs });
window.A    = id => ({ t: 'arch', id });
window.W    = name => ({ t: 'widget', name });
window.L    = (id, title, blocks, xp) => ({ id, title, blocks, xp });

// ---- Dinámicas avanzadas ----
const _t = c => c.replace(/^\n/, '').replace(/\s+$/, '');
window.BUG  = (q, code, line, why) => ({ t: 'bug', q, code: _t(code), line, why });          // line: nº (1-based) o array
window.SORT = (prompt, buckets, items) => ({ t: 'sort', prompt, buckets, items });           // items: [texto, índiceBucket]
window.CMP  = (prompt, a, b, ans, why) => ({ t: 'cmp', prompt, a: _t(a), b: _t(b), ans, why }); // ans: 'a' | 'b'
window.CHK  = (prompt, items) => ({ t: 'chk', prompt, items });
