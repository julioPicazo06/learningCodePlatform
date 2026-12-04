export type Lang = 'swift' | 'kotlin' | 'rust' | 'ts' | 'tsx' | 'bash' | 'json' | 'yaml' | 'plain';

export type Block =
  | { t: 'text'; h: string }
  | { t: 'tip'; h: string }
  | { t: 'warn'; h: string }
  | { t: 'code'; code: string; title?: string; lang?: Lang }
  | { t: 'quiz'; q: string; opts: string[]; ans: number; why?: string; code?: string }
  | { t: 'fill'; prompt: string; code: string; extra: string[] }
  | { t: 'order'; prompt: string; lines: string[]; code: boolean }
  | { t: 'match'; prompt: string; pairs: [string, string][] }
  | { t: 'arch'; id: string }
  | { t: 'widget'; name: string }
  | { t: 'bug'; q: string; code: string; line: number | number[]; why: string }
  | { t: 'sort'; prompt: string; buckets: string[]; items: [string, number][] }
  | { t: 'cmp'; prompt: string; a: string; b: string; ans: 'a' | 'b'; why: string }
  | { t: 'chk'; prompt: string; items: string[] };

export type BlockType = Block['t'];
/** Bloques que cuentan para completar una lección. */
export const REQUIRED: ReadonlySet<BlockType> = new Set<BlockType>(['quiz', 'fill', 'order', 'match', 'bug', 'sort', 'cmp', 'chk']);

export interface Lesson { id: string; title: string; blocks: Block[] }

export interface World {
  id: string;
  emoji: string;
  color: string;
  level: string;
  title: string;
  desc: string;
  lessons: Lesson[];
}

export interface ArchNode {
  id: string; l: string; e: string; x: number; y: number; c: string;
  role: string; does: string[]; never: string[];
  file?: string; code?: string; sub?: string;
}
export interface ArchEdge { from: string; to: string; l: string; desc: string; dash?: boolean }
export interface ArchDiagram {
  title: string; intro?: string; end?: string; note?: string;
  nodes: ArchNode[]; edges: ArchEdge[];
}

export interface Course {
  id: string;
  name: string;
  emoji: string;
  /** color de acento (--accent) y secundario (--accent2) del curso */
  accent: string;
  accent2: string;
  lang: Lang;
  tagline: string;
  description: string;
  worlds: World[];
  arch: Record<string, ArchDiagram>;
}
