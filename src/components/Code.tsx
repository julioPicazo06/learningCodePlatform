import { Fragment, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type Prism from 'prismjs';
import { tokenize } from '../lib/prism';
import type { Tok } from '../lib/prism';
import { useCourse } from '../lib/course-context';
import type { Lang } from '../types';

type BlankFn = (i: number) => ReactNode;

function withBlanks(s: string, blank: BlankFn | undefined, key: string): ReactNode {
  if (!blank || !s.includes('ZZBLANK')) return s;
  return s.split(/(ZZBLANK\d+ZZ)/).map((part, i) => {
    const m = /^ZZBLANK(\d+)ZZ$/.exec(part);
    return m ? <Fragment key={key + i}>{blank(+m[1])}</Fragment> : part;
  });
}

function renderTok(t: Tok, key: string, blank?: BlankFn): ReactNode {
  if (typeof t === 'string') return <Fragment key={key}>{withBlanks(t, blank, key)}</Fragment>;
  const alias = Array.isArray(t.alias) ? t.alias.join(' ') : t.alias ?? '';
  const c = t.content;
  const kids: ReactNode = Array.isArray(c)
    ? c.map((x, i) => renderTok(x as Tok, `${key}.${i}`, blank))
    : typeof c === 'string' ? withBlanks(c, blank, key) : renderTok(c as Prism.Token, `${key}.0`, blank);
  return <span key={key} className={`token ${t.type} ${alias}`}>{kids}</span>;
}

/** Texto con resaltado de sintaxis (sin contenedor). `blank` renderiza los marcadores ⟦n⟧. */
export function Tokens({ code, lang, blank }: { code: string; lang?: Lang; blank?: BlankFn }) {
  const course = useCourse();
  const l = lang ?? course.lang;
  // Los huecos ⟦n⟧ se sustituyen por un identificador para que Prism no los parta en varios tokens.
  const hasBlank = !!blank;
  const toks = useMemo(() => tokenize(hasBlank ? code.replace(/⟦(\d+)⟧/g, 'ZZBLANK$1ZZ') : code, l), [code, l, hasBlank]);
  return <>{toks.map((t, i) => renderTok(t, String(i), blank))}</>;
}

export function CodeBlock({ code, title, lang, blank, compact }: { code: string; title?: string; lang?: Lang; blank?: BlankFn; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { void navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  return (
    <div className="codewrap">
      <div className="ct"><i /><i /><i />{title && <span>{title}</span>}{!blank && <button className="copy" onClick={copy}>{copied ? '¡copiado!' : 'copiar'}</button>}</div>
      <pre style={compact ? { padding: '8px 0' } : undefined}><code><Tokens code={code} lang={lang} blank={blank} /></code></pre>
    </div>
  );
}
