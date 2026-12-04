import { COURSES } from '../courses';
import { BADGES, level, levelTitle, resetProgress, useStore, worldDoneCount } from '../lib/store';

export default function Profile() {
  const st = useStore(); const lv = level(st.xp);
  return (
    <>
      <div className="wheader"><div className="em">🏆</div><div><h1>{levelTitle(st.xp)} · Nivel {lv}</h1><p>{st.xp} XP · racha de {st.streak} día(s) · {st.badges.length}/{BADGES.length} logros</p></div></div>
      <div className="section-title"><h2>Logros</h2></div>
      <div className="badges">
        {BADGES.map(b => <div key={b.id} className={`badge${st.badges.includes(b.id) ? '' : ' locked'}`}><span className="e">{b.e}</span><b>{b.n}</b><small>{b.d}</small></div>)}
      </div>
      {COURSES.map(c => (
        <div key={c.id}>
          <div className="section-title"><h2>{c.emoji} Progreso en {c.name}</h2></div>
          {c.worlds.map(w => {
            const p = Math.round((worldDoneCount(st, c, w) / w.lessons.length) * 100);
            return <div key={w.id} className="block"><b>{w.emoji} {w.title}</b><div className="bar" style={{ marginTop: 8, '--c': w.color } as React.CSSProperties}><i style={{ width: `${p}%` }} /></div></div>;
          })}
        </div>
      ))}
      <button className="btn alt sm" style={{ marginTop: 24 }} onClick={() => { if (confirm('¿Seguro? Se borrará todo tu progreso.')) resetProgress(); }}>🗑️ Reiniciar todo el progreso</button>
    </>
  );
}
