import { useState } from 'react';
import { WTitle } from './ui';

interface Q { q: string; opts: [string, number[]][] }
interface Data { title: string; names: string[]; blurb: Record<string, string>; qs: Q[] }

const DATA: Record<'swift' | 'kotlin' | 'react', Data> = {
  swift: {
    title: 'Asistente: ¿qué arquitectura elijo?',
    names: ['MVC', 'MVVM', 'MMVC', 'MVP', 'VIPER', 'Clean', 'TCA'],
    blurb: { MVC: 'Simple y nativa de UIKit. Ideal para apps pequeñas; cuidado con el Massive VC.', MVVM: 'El estándar con SwiftUI: binding, testeable y con poco boilerplate.', MMVC: 'MVVM con Controller explícito: orquestación clara y ModelView mínimo.', MVP: 'View pasiva por protocolo: excelente para UIKit y tests.', VIPER: 'Separación máxima para equipos grandes y dominios complejos.', Clean: 'Dominio aislado con casos de uso: perfecta para apps de larga vida.', TCA: 'Estado único y reducers: ideal con SwiftUI y lógica compleja.' },
    qs: [
      { q: 'Tamaño del equipo', opts: [['1-3 personas', [2, 3, 2, 1, 0, 0, 1]], ['4-10 personas', [1, 3, 3, 2, 1, 2, 2]], ['Más de 10', [0, 2, 2, 2, 3, 3, 2]]] },
      { q: 'Framework de UI', opts: [['SwiftUI', [0, 3, 2, 0, 0, 2, 3]], ['UIKit', [3, 2, 3, 3, 3, 2, 0]], ['Mixto', [1, 3, 3, 2, 2, 3, 1]]] },
      { q: 'Complejidad del negocio', opts: [['Baja (CRUD)', [3, 3, 2, 2, 0, 0, 1]], ['Media', [1, 3, 3, 2, 2, 2, 2]], ['Alta', [0, 1, 2, 1, 3, 3, 3]]] },
      { q: 'Importancia del testing', opts: [['Poca', [3, 1, 1, 0, 0, 0, 0]], ['Importante', [0, 3, 3, 3, 2, 2, 2]], ['Crítica', [0, 1, 2, 2, 3, 3, 3]]] },
      { q: 'Prioridad del proyecto', opts: [['Rapidez de entrega', [3, 3, 2, 1, 0, 0, 0]], ['Equilibrio', [1, 3, 3, 2, 1, 2, 2]], ['Escalabilidad a largo plazo', [0, 1, 2, 2, 3, 3, 3]]] },
    ],
  },
  kotlin: {
    title: 'Asistente: ¿qué arquitectura Android elijo?',
    names: ['MVC/MVP', 'MVVM', 'MVI', 'Clean + MVVM', 'Multi-módulo'],
    blurb: { 'MVC/MVP': 'Válido para prototipos y apps con Views clásicas; escala mal.', MVVM: 'Recomendado por Google: ViewModel + StateFlow, simple y testeable.', MVI: 'Estado inmutable y un solo flujo de eventos: perfecto con Compose y pantallas complejas.', 'Clean + MVVM': 'Dominio aislado con casos de uso para apps de larga vida y mucha lógica.', 'Multi-módulo': 'Compila en paralelo y aísla equipos; úsalo cuando el proyecto o el equipo crecen.' },
    qs: [
      { q: 'Tamaño del equipo', opts: [['1-3 personas', [2, 3, 2, 1, 0]], ['4-10 personas', [1, 3, 3, 2, 2]], ['Más de 10', [0, 2, 2, 3, 3]]] },
      { q: 'UI', opts: [['Jetpack Compose', [0, 3, 3, 2, 2]], ['Views XML', [3, 3, 1, 2, 2]], ['Mixta', [1, 3, 2, 3, 2]]] },
      { q: 'Complejidad del negocio', opts: [['Baja (CRUD)', [3, 3, 1, 0, 0]], ['Media', [1, 3, 2, 2, 1]], ['Alta', [0, 1, 3, 3, 3]]] },
      { q: 'Importancia del testing', opts: [['Poca', [3, 1, 0, 0, 0]], ['Importante', [0, 3, 3, 3, 2]], ['Crítica', [0, 2, 3, 3, 3]]] },
      { q: 'Horizonte del proyecto', opts: [['Prototipo / MVP', [3, 3, 1, 0, 0]], ['Equilibrio', [1, 3, 2, 2, 1]], ['Largo plazo', [0, 2, 3, 3, 3]]] },
    ],
  },
  react: {
    title: 'Asistente: ¿cómo gestiono el estado?',
    names: ['useState + props', 'Context', 'Zustand', 'Redux Toolkit', 'TanStack Query'],
    blurb: { 'useState + props': 'Lo más simple: estado local y elevarlo lo justo. Empieza siempre aquí.', Context: 'Ideal para valores que cambian poco (tema, sesión). Cuidado con re-renders.', Zustand: 'Store global minimalista, sin boilerplate y con selectores.', 'Redux Toolkit': 'Estado complejo, equipos grandes y devtools con trazabilidad.', 'TanStack Query': 'Para datos del servidor: caché, reintentos e invalidación incluidos.' },
    qs: [
      { q: 'Tipo de estado', opts: [['UI local (toggle, formulario)', [3, 1, 0, 0, 0]], ['Compartido entre pantallas', [1, 2, 3, 3, 0]], ['Datos del servidor', [0, 0, 1, 1, 3]]] },
      { q: 'Tamaño del equipo', opts: [['1-3 personas', [3, 2, 3, 1, 3]], ['4-10 personas', [2, 2, 3, 2, 3]], ['Más de 10', [1, 1, 2, 3, 3]]] },
      { q: 'Frecuencia de cambios', opts: [['Rara', [2, 3, 1, 1, 1]], ['Media', [3, 1, 3, 2, 3]], ['Muy alta', [1, 0, 3, 3, 2]]] },
      { q: 'Trazabilidad / depuración', opts: [['Poca', [3, 2, 3, 0, 2]], ['Importante', [1, 1, 2, 3, 3]], ['Crítica', [0, 0, 1, 3, 2]]] },
      { q: 'Complejidad de la lógica', opts: [['Baja', [3, 3, 2, 0, 3]], ['Media', [1, 1, 3, 2, 3]], ['Alta', [0, 0, 2, 3, 2]]] },
    ],
  },
};

function Decider({ kind }: { kind: keyof typeof DATA }) {
  const d = DATA[kind]; const [ans, setAns] = useState<(number | null)[]>(d.qs.map(() => null));
  const done = ans.every(a => a != null);
  const sc = d.names.map(() => 0);
  if (done) ans.forEach((a, qi) => d.qs[qi].opts[a as number][1].forEach((v, i) => { sc[i] += v; }));
  const top = d.names.map((n, i) => ({ n, s: sc[i] })).sort((a, b) => b.s - a.s);
  return (
    <>
      <WTitle t={d.title} />
      {d.qs.map((q, qi) => (
        <div key={qi}>
          <b>{qi + 1}. {q.q}</b>
          <div className="seg" style={{ margin: '6px 0 12px', display: 'flex', flexWrap: 'wrap' }}>
            {q.opts.map(([l], oi) => <button key={oi} className={ans[qi] === oi ? 'on' : ''} onClick={() => setAns(a => a.map((x, k) => (k === qi ? oi : x)))}>{l}</button>)}
          </div>
        </div>
      ))}
      <div style={{ marginTop: 14 }}>
        {!done ? <span className="muted">Responde las {d.qs.length} preguntas para ver la recomendación…</span> : (
          <>
            <h3>🧙 Recomendación</h3>
            <div className="bars">{top.map(t => <div key={t.n} className="brow"><span>{t.n}</span><div className="bar"><i style={{ width: `${(t.s / 15) * 100}%` }} /></div><span>{t.s}</span></div>)}</div>
            <div className="block tip" style={{ marginTop: 14 }}><b>🏅 Tu mejor opción: {top[0].n}.</b> {d.blurb[top[0].n]}<br /><span className="muted">Alternativa: <b>{top[1].n}</b> — {d.blurb[top[1].n]}</span></div>
          </>
        )}
      </div>
    </>
  );
}

export const DeciderW = () => <Decider kind="swift" />;
export const DeciderKotlinW = () => <Decider kind="kotlin" />;
export const DeciderReactW = () => <Decider kind="react" />;
