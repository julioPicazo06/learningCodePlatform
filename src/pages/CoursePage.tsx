import { Link } from 'react-router-dom';
import { useCourse } from '../lib/course-context';
import { courseTotals, nextLesson, useStore, worldDoneCount } from '../lib/store';

export default function CoursePage() {
  const c = useCourse(); const st = useStore();
  const t = courseTotals(st, c); const nx = nextLesson(st, c);
  return (
    <>
      <section className="hero">
        <div>
          <h1>{c.name} <em>{c.emoji}</em></h1>
          <p>{c.description}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {nx
              ? <Link className="btn" to={`/c/${c.id}/l/${nx.w.id}/${nx.i}`}>{t.done ? '▶ Continuar: ' : '🚀 Empezar: '}{nx.w.lessons[nx.i].title}</Link>
              : <Link className="btn" to="/perfil">🎓 ¡Lo completaste todo! Ver logros</Link>}
            <Link className="btn alt" to={`/c/${c.id}/jefe`}>⚔️ Modo Jefe</Link>
          </div>
        </div>
        <div className="mascot">{c.emoji}</div>
      </section>
      <div className="grid-stats">
        <div className="stat"><b>{t.done}/{t.total}</b><span>Lecciones</span></div>
        <div className="stat"><b>{t.pct}%</b><span>Progreso</span></div>
        <div className="stat"><b>{c.worlds.length}</b><span>Mundos</span></div>
        <div className="stat"><b>🔥 {st.streak}</b><span>Días de racha</span></div>
      </div>
      <div className="section-title"><h2>🗺️ Mapa de mundos</h2><span className="muted">de básico a avanzado</span></div>
      <div className="worlds">
        {c.worlds.map((w, n) => {
          const d = worldDoneCount(st, c, w); const p = Math.round((d / w.lessons.length) * 100);
          return (
            <Link key={w.id} to={`/c/${c.id}/w/${w.id}`} className="world" style={{ '--c': w.color } as React.CSSProperties}>
              <span className="lvl">{w.level}</span><span className="em">{w.emoji}</span>
              <h3>{n + 1}. {w.title}</h3><p>{w.desc}</p>
              <div className="bar"><i style={{ width: `${p}%` }} /></div>
              <div className="meta"><span>{d}/{w.lessons.length} lecciones</span><span>{p}%</span></div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
