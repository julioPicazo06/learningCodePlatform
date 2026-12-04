import { WIDGET_NAMES } from '../src/courses/widgetNames';
import { WIDGETS } from '../src/components/widgets';

describe('registro de simuladores', () => {
  it.each(WIDGET_NAMES)('"%s" tiene componente', name => {
    expect(WIDGETS[name]).toBeTypeOf('function');
  });
});
