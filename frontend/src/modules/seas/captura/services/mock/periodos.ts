import type { Periodo } from '../../types';
import { guardar, leer, red } from './store';

// Mismas reglas que services/supabase/periodos.ts sobre la base de prueba.
const sinMarca = (p: Periodo & { archivado: boolean }): Periodo => {
  const copia: Partial<typeof p> = { ...p };
  delete copia.archivado;
  return copia as Periodo;
};
const porCierreDesc = (a: Periodo, b: Periodo) => b.fecha_cierre.localeCompare(a.fecha_cierre);

export async function getPeriodos(): Promise<Periodo[]> {
  return red(leer().periodos.filter((p) => !p.archivado).sort(porCierreDesc).map(sinMarca));
}

export async function getArchivedPeriodos(): Promise<Periodo[]> {
  return red(leer().periodos.filter((p) => p.archivado).sort(porCierreDesc).map(sinMarca));
}

export async function getActivePeriodo(): Promise<Periodo | null> {
  const p = leer().periodos.find((x) => x.activo && !x.archivado);
  return red(p ? sinMarca(p) : null);
}

export async function createPeriodo(periodo: Periodo): Promise<Periodo> {
  const base = leer();
  base.periodos = [...base.periodos.filter((p) => p.id !== periodo.id), { ...periodo, archivado: false }];
  guardar(base);
  return red(periodo);
}

export async function deletePeriodo(id: string): Promise<void> {
  const base = leer();
  base.periodos = base.periodos.map((p) => (p.id === id && !p.activo ? { ...p, archivado: true } : p));
  guardar(base);
  await red(null);
}

export async function restorePeriodo(id: string): Promise<void> {
  const base = leer();
  base.periodos = base.periodos.map((p) => (p.id === id ? { ...p, archivado: false } : p));
  guardar(base);
  await red(null);
}

export async function setActivePeriodo(id: string): Promise<void> {
  const base = leer();
  base.periodos = base.periodos.map((p) => ({ ...p, activo: !!id && p.id === id }));
  guardar(base);
  await red(null);
}
