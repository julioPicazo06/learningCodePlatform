import { emit } from './events';
import { pick } from './rich';

const GOOD = ['¡Eso es! 🎉', '¡Tremendo! 🚀', '¡Cada vez mejor! 💪', '¡Pura magia de compilador! ✨', '¡Crack! 🔥', '¡Perfecto! 🎯'];
const BAD = ['Casi... ¡inténtalo otra vez! 🤏', 'Hmm, repasa la explicación 📖', 'Los errores enseñan más que los aciertos 🧠', '¡Sin miedo, reintenta! 💡'];
export const cheer = () => emit({ type: 'say', msg: pick(GOOD) });
export const oops = () => emit({ type: 'say', msg: pick(BAD) });
export const say = (msg: string) => emit({ type: 'say', msg });
