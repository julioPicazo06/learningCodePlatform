import { useEffect, useRef, useState } from 'react';
import { onEvent } from '../lib/events';

export function Toasts() {
  const [items, setItems] = useState<{ id: number; msg: string; cls?: string }[]>([]);
  useEffect(() => {
    let n = 0;
    return onEvent(e => {
      if (e.type !== 'toast') return;
      const id = ++n; setItems(a => [...a, { id, msg: e.msg, cls: e.cls }]);
      setTimeout(() => setItems(a => a.filter(x => x.id !== id)), 3100);
    });
  }, []);
  return <div id="toasts">{items.map(t => <div key={t.id} className={`toast ${t.cls ?? ''}`}>{t.msg}</div>)}</div>;
}

export function Mascot({ emoji }: { emoji: string }) {
  const [msg, setMsg] = useState(''); const [show, setShow] = useState(false); const timer = useRef<number>(0);
  useEffect(() => onEvent(e => {
    if (e.type !== 'say') return;
    setMsg(e.msg); setShow(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setShow(false), 3800);
  }), []);
  return <div id="bubble"><div className="b">{emoji}</div><div className={`say ${show ? 'show' : ''}`}>{msg}</div></div>;
}

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => onEvent(e => {
    if (e.type !== 'confetti') return;
    const c = ref.current; const x = c?.getContext('2d'); if (!c || !x) return;
    c.width = innerWidth; c.height = innerHeight;
    const cols = ['#ff6a3d', '#7c5cff', '#3ddc97', '#ffc857', '#6bdfff', '#ff7ab2'];
    const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 16, vy: Math.random() * -14 - 3, s: Math.random() * 8 + 4, c: cols[Math.floor(Math.random() * cols.length)], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 }));
    let f = 0;
    const loop = () => {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.6); x.restore(); });
      if (++f < 150) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
    };
    loop();
  }), []);
  return <canvas id="confetti" ref={ref} />;
}
