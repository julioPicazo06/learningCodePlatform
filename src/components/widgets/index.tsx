import type { ComponentType } from 'react';
import type { WidgetProps } from './ui';
import { ArcW, CopyW, CowW, DependencyW, OptionalW } from './swift';
import { AsyncW, BackoffW, CacheW, ModulesW, SpringW, StateUIW, TaskGroupW } from './shared';
import { EffectW, FlowW, NarrowingW, NullableW, RerenderW } from './lang';
import { DeciderKotlinW, DeciderReactW, DeciderW } from './decider';
import { useCourse } from '../../lib/course-context';
import type { WidgetName } from '../../courses/widgetNames';

const wrap = (C: ComponentType) => (_p: WidgetProps) => <C />;

export const WIDGETS: Record<WidgetName, ComponentType<WidgetProps>> = {
  optional: wrap(OptionalW), copy: wrap(CopyW), arc: wrap(ArcW), dependency: wrap(DependencyW), cow: wrap(CowW),
  swiftuiState: StateUIW, stateui: StateUIW,
  nullable: wrap(NullableW), flow: wrap(FlowW),
  rerender: wrap(RerenderW), effect: wrap(EffectW), narrowing: wrap(NarrowingW),
  async: AsyncW, taskgroup: TaskGroupW, spring: SpringW, backoff: BackoffW, cache: wrap(CacheW), modules: wrap(ModulesW),
  decider: wrap(DeciderW), 'decider-kotlin': wrap(DeciderKotlinW), 'decider-react': wrap(DeciderReactW),
};

export function WidgetView({ name }: { name: string }) {
  const course = useCourse();
  const C = (WIDGETS as Record<string, ComponentType<WidgetProps>>)[name];
  if (!C) return <div className="block warn">Simulador desconocido: {name}</div>;
  return <div className="widget"><C lang={course.lang} /></div>;
}
