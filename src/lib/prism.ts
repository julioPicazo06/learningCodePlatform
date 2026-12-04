import Prism from 'prismjs';
import 'prismjs/components/prism-swift';
import 'prismjs/components/prism-kotlin';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import type { Lang } from '../types';

const MAP: Record<Lang, string | null> = {
  swift: 'swift', kotlin: 'kotlin', rust: 'rust', ts: 'typescript', tsx: 'tsx', bash: 'bash', json: 'json', yaml: 'yaml', plain: null,
};

export type Tok = string | Prism.Token;

export function tokenize(code: string, lang: Lang): Tok[] {
  const g = MAP[lang];
  const grammar = g ? Prism.languages[g] : undefined;
  return grammar ? Prism.tokenize(code, grammar) : [code];
}
