import { useEffect, useMemo, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useCourse, LessonContext } from '../lib/course-context';
import type { LessonCtx } from '../lib/course-context';
import { blockDone, completeBlock, lessonDone, lessonKey, markLesson, requiredIdx, addXP, useStore } from '../lib/store';
import { cheer, say } from '../lib/phrases';
import { emit } from '../lib/events';
import { BlockView } from '../components/blocks/BlockView';

export default function LessonPage() {
  const course = useCourse(); const st = useStore(); const params = useParams();
  const world = course.worlds.find(w => w.id === params.world);
  const li = Number(params.idx);
  const lesson = world?.lessons[li];
  const compRef = useRef<HTMLDivElement>(null);
  const key = world && lesson ? lessonKey(world, lesson) : '';
  const done = !!lesson && lessonDone(st, course.id, key);
  const wasDone = useRef(done);

  useEffect(() => {
    window.scrollTo(0, 0); wasDone.current = done;
    if (lesson) say(`Lección: ${lesson.title} — ¡tú puedes! 💪`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world?.id, li]);
  useEffect(() => {
    if (done && !wasDone.current) { wasDone.current = true; compRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }, [done]);

  const ctx = useMemo<LessonCtx | null>(() => {
    if (!world || !lesson) return null;
    return {
      course, world, lesson, lessonKey: key,
      isDone: i => blockDone(st, course.id, `${key}#${i}`),
      complete: (i, firstTry) => { completeBlock(course, world, lesson, i, firstTry); cheer(); },
    };
  }, [course, world, lesson, key, st]);

  if (!world || !lesson || !ctx) return <Navigate to={`/c/${course.id}`} replace />;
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
        <button className="btn" onClick={() => { markLesson(course.id, key); addXP(25); emit({ type: 'confetti' }); }}>✅ Marcar como completada</button>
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
