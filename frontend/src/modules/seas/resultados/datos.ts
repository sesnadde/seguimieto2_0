import { useQuery } from '@tanstack/react-query';
import { resolverEntidad } from '@/shared/data/entidades';
import { obtenerFilasSesea } from './service';
import { calcularIndicadores, parseNivel } from './lib/indicadores';
import { NACIONAL } from './lib/constants';
import type { FilaDatos, Indicadores } from './lib/types';

export interface Periodo {
  anio: number;
  trimestre: number;
}

export function useFilasSesea() {
  return useQuery({ queryKey: ['seas', 'resultados', 'filas'], queryFn: obtenerFilasSesea, staleTime: 5 * 60_000 });
}

/** Periodos con datos, del más reciente al más antiguo. */
export function periodosDisponibles(filas: FilaDatos[]): Periodo[] {
  const vistos = new Map<string, Periodo>();
  for (const f of filas) vistos.set(`${f.anio}-${f.trimestre}`, { anio: Number(f.anio), trimestre: Number(f.trimestre) });
  return [...vistos.values()].sort((a, b) => b.anio - a.anio || b.trimestre - a.trimestre);
}

export function filasDelPeriodo(filas: FilaDatos[], p: Periodo): FilaDatos[] {
  return filas.filter((f) => Number(f.anio) === p.anio && Number(f.trimestre) === p.trimestre);
}

/** Clave canónica de entidad (catálogo de la plataforma) para una fila de la base SESEA. */
export function idEntidadDeFila(fila: FilaDatos): string | undefined {
  return (resolverEntidad(fila.nom_ent) ?? resolverEntidad(Number(fila.id_ent)))?.id;
}

/** Grado de consolidación por entidad; `null` cuando la entidad no tiene información. */
export function gradoPorEntidad(filasPeriodo: FilaDatos[]): Record<string, number | null> {
  const valores: Record<string, number | null> = {};
  for (const f of filasPeriodo) {
    const id = idEntidadDeFila(f);
    if (!id) continue;
    valores[id] = f.tiene_informacion === 1 && f.grado_cons_total !== null ? Number(f.grado_cons_total) : null;
  }
  return valores;
}

/** Nivel de consolidación (N0–N4) por entidad, tomado del texto oficial; `null` sin información. */
function nivelPorEntidad(filasPeriodo: FilaDatos[]): Record<string, number | null> {
  const valores: Record<string, number | null> = {};
  for (const f of filasPeriodo) {
    const id = idEntidadDeFila(f);
    if (!id) continue;
    valores[id] = f.tiene_informacion === 1 ? parseNivel(f.grado_cons_text).nivel : null;
  }
  return valores;
}

/** Resumen nacional del periodo más reciente (portada y centro de resultados). */
export interface ResumenSeas {
  periodo: Periodo;
  indicadores: Indicadores;
  grados: Record<string, number | null>;
  niveles: Record<string, number | null>;
  entidadesConInformacion: number;
  entidadesTotales: number;
}

export function resumenSeas(filas: FilaDatos[]): ResumenSeas | null {
  const periodo = periodosDisponibles(filas)[0];
  if (!periodo) return null;
  const delPeriodo = filasDelPeriodo(filas, periodo);
  const indicadores = calcularIndicadores(delPeriodo, NACIONAL);
  return {
    periodo,
    indicadores,
    grados: gradoPorEntidad(delPeriodo),
    niveles: nivelPorEntidad(delPeriodo),
    entidadesConInformacion: indicadores.entidades,
    entidadesTotales: delPeriodo.length,
  };
}
