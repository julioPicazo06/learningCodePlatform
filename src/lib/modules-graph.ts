export interface Edge { a: string; b: string; on: boolean }

export const RULES = ['Sin ciclos', 'Un Feature NO depende de otro Feature', 'Core no depende de Networking, UI ni Features', 'DesignSystem no depende de nadie del proyecto'];
const isFeature = (n: string) => n.startsWith('Feature');

const reaches = (on: Edge[], from: string, to: string, seen = new Set<string>()): boolean => {
  if (from === to) return true;
  seen.add(from);
  return on.filter(e => e.a === from && !seen.has(e.b)).some(e => reaches(on, e.b, to, seen));
};

/** Reglas que viola cada dependencia activa (vacío = grafo válido). */
export function moduleViolations(edges: Edge[]): Map<Edge, string[]> {
  const on = edges.filter(e => e.on);
  const out = new Map<Edge, string[]>();
  for (const e of on) {
    const broken: string[] = [];
    if (reaches(on, e.b, e.a)) broken.push(RULES[0]);
    if (isFeature(e.a) && isFeature(e.b)) broken.push(RULES[1]);
    if (e.a === 'Core' && (e.b === 'Networking' || e.b === 'DesignSystem' || isFeature(e.b))) broken.push(RULES[2]);
    if (e.a === 'DesignSystem') broken.push(RULES[3]);
    if (broken.length) out.set(e, broken);
  }
  return out;
}

/** Orden de compilación (dependencias primero). Solo tiene sentido en un grafo sin ciclos. */
export function buildOrder(edges: Edge[]): string[] {
  const on = edges.filter(e => e.on); const seen = new Set<string>(); const order: string[] = [];
  const visit = (n: string) => {
    if (seen.has(n)) return;
    seen.add(n);
    on.filter(e => e.a === n).forEach(e => visit(e.b));
    order.push(n);
  };
  ['App', 'FeatureHome', 'FeatureProfile', 'Core', 'Networking', 'DesignSystem'].forEach(visit);
  return order;
}
