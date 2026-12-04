import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useCourse, LessonContext } from '../lib/course-context';
import type { LessonCtx } from '../lib/course-context';
import type { Lesson, World } from '../types';
import { blockDone, completeBlock, lessonDone, finishLesson, lessonKey, requiredIdx, useStore } from '../lib/store';
import { cheer, say } from '../lib/phrases';
import { BlockView } from '../components/blocks/BlockView';

export default function LessonPage() {
  const course = useCourse(); const params = useParams();
  const world = course.worlds.find(w => w.id === params.world);
  const li = Number(params.idx);
  const lesson = world?.lessons[li];
  if (!world || !lesson) return <Navigate to={`/c/${course.id}`} replace />;
  // key: al cambiar de lección se monta una nueva, con el estado de scroll/“ya estaba hecha” reiniciado
  return <LessonView key={`${world.id}/${li}`} world={world} li={li} lesson={lesson} />;
}

function LessonView({ world, li, lesson }: { world: World; li: number; lesson: Lesson }) {
  const course = useCourse(); const st = useStore();
  const compRef = useRef<HTMLDivElement>(null);
  const key = lessonKey(world, lesson);
  const done = lessonDone(st, course.id, key);
  const wasDone = useRef(done);

  useEffect(() => { window.scrollTo(0, 0); say(`Lección: ${lesson.title} — ¡tú puedes! 💪`); }, [lesson.title]);
  useEffect(() => {
    if (done && !wasDone.current) { wasDone.current = true; compRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }, [done]);

  const ctx: LessonCtx = {
    course, world, lesson, lessonKey: key,
    isDone: i => blockDone(st, course.id, `${key}#${i}`),
    complete: (i, firstTry) => { completeBlock(course, world, lesson, i, firstTry); cheer(); },
  };

  const req = requiredIdx(lesson);
  const wi = course.worlds.indexOf(world);
  const hasNextLesson = li + 1 < world.lessons.length;
  const nextHref = hasNextLesson ? `/c/${course.id}/l/${world.id}/${li + 1}` : wi + 1 < course.worlds.length ? `/c/${course.id}/w/${course.worlds[wi + 1].id}` : '/perfil';
  const nextLabel = hasNextLesson ? 'Siguiente lección →' : wi + 1 < course.worlds.length ? 'Siguiente mundo →' : '🏆 Ver logros';
  const prevHref = li > 0 ? `/c/${course.id}/l/${world.id}/${li - 1}` : `/c/${course.id}/w/${world.id}`;

  return (
    <LessonContext.Provider value={ctx}>
      <div className="crumbs"><Link to="/">🗺️ Cursos</Link> › <Link to={`/c/${course.id}`}>{course.emoji} {course.name}</Link> › <Link to={`/c/${course.id}/w/${world.id}`}>{world.emoji} {world.title}</Link> › Lección {li + 1}</div>
      <div className="lhead"><h1>{lesson.title}</h1></div>
      <div className="dots">{req.map(j => <i key={j} className={blockDone(st, course.id, `${key}#${j}`) ? 'on' : ''} />)}</div>
      {lesson.blocks.map((b, i) => <BlockView key={`${key}:${i}`} b={b} i={i} />)}
      {!req.length && !done && (
        <button className="btn" onClick={() => finishLesson(course.id, key)}>✅ Marcar como completada</button>
      )}
      {done && (
        <div className="complete" ref={compRef}>
          <div style={{ fontSize: '3rem' }}>🎉</div><h2>¡Lección completada!</h2>
          <p className="muted">Has dominado «{lesson.title}».</p>
          <Link className="btn" to={nextHref}>{nextLabel}</Link>
        </div>
      )}
      <div className="lnav">
        <Link className="btn alt sm" to={prevHref}>{li > 0 ? '← Anterior' : '← Mundo'}</Link>
        <Link className="btn alt sm" to={nextHref}>{nextLabel}</Link>
      </div>
    </LessonContext.Provider>
  );
}
