import { Link, NavLink, Outlet, useMatch } from 'react-router-dom';
import { level, levelTitle, useStore, XP_LEVEL } from '../lib/store';
import { getCourse } from '../courses';
import { Confetti, Mascot, Toasts } from './Overlays';

export default function Layout() {
  const st = useStore();
  const m = useMatch('/c/:course/*');
  const course = getCourse(m?.params.course);
  const style = course ? ({ '--accent': course.accent, '--accent2': course.accent2 } as React.CSSProperties) : undefined;
  return (
    <div style={style} className="app-shell">
      <header className="top">
        <div className="top-in">
          <Link className="logo" to="/"><span className="bird">🎮</span><span>Dev<b>Quest</b></span></Link>
          <nav>
            <NavLink to="/" end>🗺️ Cursos</NavLink>
            {course && <NavLink to={`/c/${course.id}`} end>{course.emoji} {course.name.split(' ')[0]}</NavLink>}
            {course && <NavLink to={`/c/${course.id}/jefe`}>⚔️ Jefe</NavLink>}
            <NavLink to="/perfil">🏆 Logros</NavLink>
          </nav>
          <div className="stats">
            <div className="chip" title="Racha diaria">🔥 <span>{st.streak}</span></div>
            <div className="chip" title={levelTitle(st.xp)}>⭐ <span>Nv {level(st.xp)}</span></div>
            <div className="chip" title="Experiencia"><div className="xpbar"><i style={{ width: `${((st.xp % XP_LEVEL) / XP_LEVEL) * 100}%` }} /></div><span>{st.xp} XP</span></div>
          </div>
        </div>
      </header>
      <main id="app"><Outlet /></main>
      <footer>DevQuest · React + TypeScript + Vite · Tu progreso se guarda en este navegador</footer>
      <Mascot emoji={course?.emoji ?? '🎮'} />
      <Toasts />
      <Confetti />
    </div>
  );
}
