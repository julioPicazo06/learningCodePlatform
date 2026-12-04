import type { Course } from '../../types';
import { archDiagrams } from './arch';
import { worlds } from './worlds';

export const kotlin: Course = {
  id: 'kotlin',
  name: 'Kotlin & Android',
  emoji: '🤖',
  accent: '#a97bff',
  accent2: '#ff8a3d',
  lang: 'kotlin',
  tagline: 'De val/var a coroutines, Compose y arquitecturas Android',
  description: 'Kotlin moderno: null safety, sealed classes, coroutines y Flow, Jetpack Compose, MVVM/MVI/Clean, Hilt, Room, Retrofit y testing.',
  worlds,
  arch: archDiagrams,
};
