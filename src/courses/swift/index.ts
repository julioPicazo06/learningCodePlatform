import type { Course } from '../../types';
import { archDiagrams } from './arch';
import { worlds } from './worlds';

export const swift: Course = {
  id: 'swift',
  name: 'Swift & iOS',
  emoji: '🐦',
  accent: '#ff6a3d',
  accent2: '#7c5cff',
  lang: 'swift',
  tagline: 'De let/var a VIPER, MMVC, Clean y Swift 6',
  description: 'Fundamentos, tipos, concurrencia, SwiftUI, UIKit, arquitecturas (MVC, MVVM, MMVC, MVP, VIPER, Clean, TCA), librerías, testing y un proyecto final.',
  worlds,
  arch: archDiagrams,
};
