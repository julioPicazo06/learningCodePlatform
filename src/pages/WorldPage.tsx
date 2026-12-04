import { Link, Navigate, useParams } from 'react-router-dom';
import { useCourse } from '../lib/course-context';
import { lessonDone, lessonKey, requiredIdx, useStore } from '../lib/store';

export default function WorldPage() {
  const c = useCourse(); const st = useStore(); const { world } = useParams();
  const w = c.worlds.find(x => x.id === world);
  if (!w) return <Navigate to={`/c/${c.id}`} replace />;
  return (
    <>
      <div className="crumbs"><Link to="/">🗺️ Cursos</Link> › <Link to={`/c/${c.id}`}>{c.emoji} {c.name}</Link> › {w.title}</div>
      <div className="wheader" style={{ '--c': w.color } as React.CSSProperties}>
        <div className="em">{w.emoji}</div>
        <div><h1>{w.title}</h1><p>{w.desc}</p></div>
      </div>
      <div className="path">
        {w.lessons.map((l, i) => {
          const done = lessonDone(st, c.id, lessonKey(w, l)); const n = requiredIdx(l).length;
          return (
            <Link key={l.id} to={`/c/${c.id}/l/${w.id}/${i}`} className={`node${done ? ' done' : ''}`} style={{ '--c': w.color } as React.CSSProperties}>
              <div className="dot">{done ? '✓' : i + 1}</div>
              <div><h3>{l.title}</h3><small>{n} retos{l.blocks.some(b => b.t === 'arch') ? ' · diagrama' : ''}{l.blocks.some(b => b.t === 'widget') ? ' · simulador' : ''}</small></div>
              <div className="xp">+{n * 10 + 25} XP</div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
