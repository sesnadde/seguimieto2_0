import { useOutletContext } from 'react-router-dom';
import type { Entidad } from '@/shared/data/entidades';

export interface ContextoCaptura {
  entidad: Entidad;
  /** Nombre de la entidad como lo guarda la base de Códigos de ética. */
  estado: string;
  esAdmin: boolean;
  /** Conserva ?entidad= (vista de administración) al navegar entre pasos. */
  sufijo: string;
}

export function useContextoCaptura() {
  return useOutletContext<ContextoCaptura>();
}
