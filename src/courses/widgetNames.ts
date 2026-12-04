/**
 * Registro de nombres de simuladores disponibles para `W('nombre')`.
 * Cada nombre debe existir en src/components/widgets/index.tsx (lo verifica un test).
 */
export const WIDGET_NAMES = [
  // Swift
  'optional', 'copy', 'arc', 'swiftuiState', 'dependency', 'cow',
  // Kotlin
  'nullable', 'flow',
  // React + TypeScript
  'rerender', 'effect', 'narrowing',
  // Compartidos (el código mostrado se adapta al lenguaje del curso)
  'async', 'taskgroup', 'stateui', 'spring', 'backoff', 'cache', 'modules',
  // Asistentes de arquitectura
  'decider', 'decider-kotlin', 'decider-react',
] as const;
export type WidgetName = (typeof WIDGET_NAMES)[number];
