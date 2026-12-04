import type { ElementType } from 'react';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** `código` → <code>, **negrita** → <b>. El resto se asume HTML de confianza (contenido propio). */
export const richHtml = (s: string) =>
  s.replace(/`([^`]+)`/g, (_, c: string) => '<code>' + esc(c) + '</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

export function Rich({ s, as: Tag = 'span', className }: { s: string; as?: ElementType; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: richHtml(s) }} />;
}

export const shuffle = <T,>(a: readonly T[]): T[] => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
