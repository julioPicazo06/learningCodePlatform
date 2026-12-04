import type { Course } from '../../types';
import { archDiagrams } from './arch';
import { worlds } from './worlds';

export const reactTs: Course = {
  id: 'react-ts',
  name: 'React + TypeScript',
  emoji: '⚛️',
  accent: '#38bdf8',
  accent2: '#a78bfa',
  lang: 'tsx',
  tagline: 'De tipos y hooks a arquitectura frontend de producción',
  description: 'TypeScript sólido, React moderno (hooks, Suspense), estado y datos, arquitectura por features, testing y CI/CD con pnpm y Vite.',
  worlds,
  arch: archDiagrams,
};
