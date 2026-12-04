import type { Course } from '../../types';
import { archDiagrams } from './arch';
import { worlds } from './worlds';

export const rust: Course = {
  id: 'rust',
  name: 'Rust Systems & Backend',
  emoji: '🦀',
  accent: '#f97316',
  accent2: '#22d3ee',
  lang: 'rust',
  tagline: 'Ownership, traits, async con Tokio y arquitectura backend sólida',
  description: 'Aprende Rust desde tipos y ownership hasta concurrencia, servicios HTTP y diseño limpio para producción.',
  worlds,
  arch: archDiagrams,
};
