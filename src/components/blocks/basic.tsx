import type { Block } from '../../types';
import { Rich } from '../../lib/rich';
import { CodeBlock } from '../Code';

type P<T extends Block['t']> = { b: Extract<Block, { t: T }> };

export const TextBlock = ({ b }: P<'text'>) => <div className="block text" dangerouslySetInnerHTML={{ __html: b.h }} />;
export const TipBlock = ({ b }: P<'tip'>) => <div className="block tip"><b>💡 Tip:</b> <Rich s={b.h} /></div>;
export const WarnBlock = ({ b }: P<'warn'>) => <div className="block warn"><b>⚠️ Ojo:</b> <Rich s={b.h} /></div>;
export const CodeView = ({ b }: P<'code'>) => <div className="block" style={{ padding: 10 }}><CodeBlock code={b.code} title={b.title} lang={b.lang} /></div>;
