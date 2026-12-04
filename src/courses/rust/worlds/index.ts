import type { World } from '../../../types';
import fundamentos from './fundamentos';
import tipos from './tipos';
import ownership from './ownership';
import asyncWorld from './async';
import arquitectura from './arquitectura';

export const worlds: World[] = [fundamentos, tipos, ownership, asyncWorld, arquitectura];
