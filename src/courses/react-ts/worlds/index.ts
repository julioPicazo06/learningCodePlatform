import type { World } from '../../../types';
import rtTsFundamentos from './rt-ts-fundamentos';
import rtTsAvanzado from './rt-ts-avanzado';
import rtEsencial from './rt-esencial';
import rtHooks from './rt-hooks';
import rtEstadoRutas from './rt-estado-rutas';
import rtArquitectura from './rt-arquitectura';
import rtPro from './rt-pro';
import rtProyecto from './rt-proyecto';

// Importa aquí cada mundo y agrégalo al array (el orden = orden en el mapa).
export const worlds: World[] = [
  rtTsFundamentos,
  rtTsAvanzado,
  rtEsencial,
  rtHooks,
  rtEstadoRutas,
  rtArquitectura,
  rtPro,
  rtProyecto,
];
