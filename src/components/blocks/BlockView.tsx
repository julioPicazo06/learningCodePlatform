import type { Block } from '../../types';
import { CodeView, TextBlock, TipBlock, WarnBlock } from './basic';
import { Bug, Cmp, Quiz } from './quizzes';
import { Chk, Fill, Match, Order, Sort } from './puzzles';
import { ArchView } from './Arch';
import { WidgetView } from '../widgets';

export function BlockView({ b, i }: { b: Block; i: number }) {
  switch (b.t) {
    case 'text': return <TextBlock b={b} />;
    case 'tip': return <TipBlock b={b} />;
    case 'warn': return <WarnBlock b={b} />;
    case 'code': return <CodeView b={b} />;
    case 'quiz': return <Quiz b={b} i={i} />;
    case 'fill': return <Fill b={b} i={i} />;
    case 'order': return <Order b={b} i={i} />;
    case 'match': return <Match b={b} i={i} />;
    case 'bug': return <Bug b={b} i={i} />;
    case 'sort': return <Sort b={b} i={i} />;
    case 'cmp': return <Cmp b={b} i={i} />;
    case 'chk': return <Chk b={b} i={i} />;
    case 'arch': return <div className="block"><ArchView id={b.id} /></div>;
    case 'widget': return <div className="block"><WidgetView name={b.name} /></div>;
  }
}
