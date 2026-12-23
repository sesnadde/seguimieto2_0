import type { EstructuraSEA } from '../../data/estructura';
import type { OrganoKey } from '../../types';
import { guardar, leer, red } from './store';

export async function getEstructura(): Promise<EstructuraSEA> {
  return red(leer().estructura, 80);
}

export async function updateEstructura(estadoId: string, organo: OrganoKey, value: number): Promise<EstructuraSEA> {
  const base = leer();
  base.estructura[estadoId] = { ...(base.estructura[estadoId] ?? { cs: 0, cpc: 0, cc: 0, crsf: 0, st: 0 }), [organo]: value };
  guardar(base);
  return red(base.estructura);
}
