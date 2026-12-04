import type { Course } from '../types';
import { swift } from './swift';
import { kotlin } from './kotlin';
import { reactTs } from './react-ts';
import { rust } from './rust/index';

export const COURSES: Course[] = [swift, kotlin, reactTs, rust];
export const getCourse = (id: string | undefined) => COURSES.find(c => c.id === id);
