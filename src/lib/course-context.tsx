import { createContext, useContext } from 'react';
import type { Course, Lesson, World } from '../types';

export const CourseContext = createContext<Course | null>(null);
export function useCourse(): Course {
  const c = useContext(CourseContext);
  if (!c) throw new Error('useCourse fuera de un curso');
  return c;
}

export interface LessonCtx {
  course: Course; world: World; lesson: Lesson; lessonKey: string;
  isDone: (i: number) => boolean;
  complete: (i: number, firstTry: boolean) => void;
}
export const LessonContext = createContext<LessonCtx | null>(null);
export function useLesson(): LessonCtx {
  const c = useContext(LessonContext);
  if (!c) throw new Error('useLesson fuera de una lección');
  return c;
}
