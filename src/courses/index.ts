import type { Course } from '../types';
import { swift } from './swift';
import { kotlin } from './kotlin';
import { reactTs } from './react-ts';

export const COURSES: Course[] = [swift, kotlin, reactTs];
export const getCourse = (id: string | undefined) => COURSES.find(c => c.id === id);
