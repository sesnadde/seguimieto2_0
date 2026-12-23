import type { Estado } from '../../types';
import { leer, red } from './store';

export async function getEstados(): Promise<Estado[]> {
  return red([...leer().estados].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')));
}
