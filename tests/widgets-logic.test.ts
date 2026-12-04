import { backoffSteps } from '../src/components/widgets/shared';
import { buildOrder, moduleViolations, RULES } from '../src/lib/modules-graph';
import type { Edge } from '../src/lib/modules-graph';

const e = (a: string, b: string, on = true): Edge => ({ a, b, on });

describe('backoffSteps', () => {
  it('éxito tras N fallos, con espera exponencial sin jitter', () => {
    const s = backoffSteps(2, 4, 1, false).map(x => x.m);
    expect(s[1]).toContain('espera 1.0s');
    expect(s[3]).toContain('espera 2.0s');
    expect(s[4]).toContain('✅ 200 OK');
    expect(s.at(-1)).toContain('3.0s de espera acumulada');
  });
  it('agota los reintentos si el servidor falla más veces que el máximo', () => {
    const s = backoffSteps(9, 2, 1, false);
    expect(s.filter(x => x.c === 'bad').length).toBe(4); // 3 intentos fallidos + mensaje final
    expect(s.at(-1)?.m).toContain('Agotados');
  });
  it('limita la espera a 30 s y suma jitter determinista', () => {
    expect(backoffSteps(8, 8, 3, false).some(x => x.m.includes('espera 30.0s'))).toBe(true);
    expect(backoffSteps(1, 3, 1, true, () => 1)[1].m).toContain('espera 1.3s');
  });
});

describe('módulos: reglas de arquitectura', () => {
  const rules = (edges: Edge[], from: string, to: string) => moduleViolations(edges).get(edges.find(x => x.a === from && x.b === to)!);
  it('detecta ciclos en ambas aristas', () => {
    const g = [e('A', 'B'), e('B', 'A')];
    expect(rules(g, 'A', 'B')).toContain(RULES[0]);
    expect(rules(g, 'B', 'A')).toContain(RULES[0]);
  });
  it('un Feature no depende de otro Feature', () => {
    expect(rules([e('FeatureHome', 'FeatureProfile')], 'FeatureHome', 'FeatureProfile')).toContain(RULES[1]);
  });
  it('Core no depende de Networking, UI ni Features; DesignSystem de nadie', () => {
    expect(rules([e('Core', 'Networking')], 'Core', 'Networking')).toContain(RULES[2]);
    expect(rules([e('Core', 'FeatureHome')], 'Core', 'FeatureHome')).toContain(RULES[2]);
    expect(rules([e('DesignSystem', 'Core')], 'DesignSystem', 'Core')).toContain(RULES[3]);
  });
  it('las aristas desactivadas se ignoran', () => {
    expect(moduleViolations([e('Core', 'Networking', false)]).size).toBe(0);
  });
  it('un grafo válido compila en orden de dependencias', () => {
    const g = [e('App', 'FeatureHome'), e('FeatureHome', 'Core'), e('FeatureHome', 'DesignSystem')];
    expect(moduleViolations(g).size).toBe(0);
    const order = buildOrder(g);
    expect(order.indexOf('Core')).toBeLessThan(order.indexOf('FeatureHome'));
    expect(order.indexOf('FeatureHome')).toBeLessThan(order.indexOf('App'));
  });
});
