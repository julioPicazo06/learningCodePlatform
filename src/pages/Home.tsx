import { Link } from 'react-router-dom';
import { COURSES } from '../courses';
import { courseTotals, nextLesson, useStore, BADGES } from '../lib/store';

export default function Home() {
  const st = useStore();
  const totalLessons = COURSES.reduce((a, c) => a + courseTotals(st, c).total, 0);
  const doneLessons = COURSES.reduce((a, c) => a + courseTotals(st, c).done, 0);
  return (
    <>
      <section className="hero">
        <div>
          <h1>Aprende a programar <em>jugando</em> 🎮</h1>
          <p>Swift, Kotlin y React + TypeScript: desde lo básico hasta arquitectura, rendimiento y un proyecto final. Retos, caza de bugs, code reviews, diagramas animados, simuladores y Modo Jefe. Todo en modo oscuro 🌙.</p>
        </div>
        <div className="mascot">🚀</div>
      </section>
      <div className="grid-stats">
        <div className="stat"><b>{st.xp}</b><span>XP total</span></div>
        <div className="stat"><b>{doneLessons}/{totalLessons}</b><span>Lecciones</span></div>
        <div className="stat"><b>🔥 {st.streak}</b><span>Días de racha</span></div>
        <div className="stat"><b>{st.badges.length}/{BADGES.length}</b><span>Logros</span></div>
      </div>
      <div className="section-title"><h2>📚 Elige tu curso</h2><span className="muted">cada curso lleva su propio progreso</span></div>
      <div className="worlds">
        {COURSES.map(c => {
          const t = courseTotals(st, c); const nx = nextLesson(st, c);
          return (
            <Link key={c.id} to={`/c/${c.id}`} className="world" style={{ '--c': c.accent } as React.CSSProperties}>
              <span className="lvl">{c.worlds.length} mundos</span>
              <span className="em">{c.emoji}</span>
              <h3>{c.name}</h3>
              <p>{c.tagline}</p>
              <div className="bar"><i style={{ width: `${t.pct}%` }} /></div>
              <div className="meta"><span>{t.done}/{t.total} lecciones</span><span>{nx ? (t.done ? 'Continuar →' : 'Empezar →') : '🎓 Completado'}</span></div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
