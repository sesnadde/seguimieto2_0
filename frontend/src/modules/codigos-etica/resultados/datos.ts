import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IS_MOCK } from '@/config/env';
import { resolverEntidad } from '@/shared/data/entidades';
import { suscribirMock } from '@/shared/lib/mockStore';
import { LLAVE_MOCK_CODIGOS, obtenerResultadosCodigos } from '../service';
import type { DetalleCodigo, ResultadosCodigos } from '../types';

const CLAVE_RESULTADOS_CODIGOS = ['codigos-etica', 'resultados'] as const;

/**
 * Resultados públicos. Como en el tablero original (canal realtime de
 * Supabase), la vista se actualiza cuando cambia la captura: en modo de
 * prueba se escucha el almacén local; en la etapa de backend, el canal.
 */
export function useResultadosCodigos() {
  const qc = useQueryClient();
  useEffect(() => {
    if (!IS_MOCK) return;
    return suscribirMock((llave) => {
      if (llave === '*' || llave === LLAVE_MOCK_CODIGOS) qc.invalidateQueries({ queryKey: CLAVE_RESULTADOS_CODIGOS });
    });
  }, [qc]);
  return useQuery({ queryKey: CLAVE_RESULTADOS_CODIGOS, queryFn: obtenerResultadosCodigos, staleTime: 60_000 });
}

export interface Cumplimiento {
  /** Códigos publicados (¿Cuenta con código? = Sí). */
  publicados: number;
  /** De los publicados, cuántos cumplen los Lineamientos. */
  cumplen: number;
  /** % de cumplimiento; `null` si no hay códigos publicados. */
  porcentaje: number | null;
}

/**
 * % de cumplimiento = de los códigos ya publicados, cuántos cumplen los
 * Lineamientos (misma regla que el tablero original).
 */
function cumplimiento(detalle: DetalleCodigo[]): Cumplimiento {
  const publicados = detalle.filter((d) => d.cuenta_codigo === 'Sí');
  const cumplen = publicados.filter((d) => d.cumple_lineamientos === 'Sí').length;
  return { publicados: publicados.length, cumplen, porcentaje: publicados.length ? (cumplen / publicados.length) * 100 : null };
}

export interface ResumenCodigos {
  nacional: Cumplimiento;
  porEntidad: Record<string, Cumplimiento>;
  /** % de cumplimiento por id de entidad (para el mapa). */
  valoresMapa: Record<string, number | null>;
  entidadesConInformacion: number;
  serie: { x: string; y: number }[];
}

export function resumirCodigos(datos: ResultadosCodigos): ResumenCodigos {
  const porEntidad: Record<string, Cumplimiento> = {};
  const valoresMapa: Record<string, number | null> = {};
  for (const e of datos.estados) {
    const id = resolverEntidad(e.entidad)?.id;
    if (!id) continue;
    porEntidad[id] = cumplimiento(e.detalle);
    valoresMapa[id] = porEntidad[id].porcentaje;
  }
  return {
    nacional: cumplimiento(datos.estados.flatMap((e) => e.detalle)),
    porEntidad,
    valoresMapa,
    entidadesConInformacion: datos.estados.filter((e) => e.detalle.length > 0).length,
    serie: datos.años.map((a, i) => ({ x: String(a), y: datos.valores[i] })),
  };
}

/** Serie acumulada por año para un subconjunto de códigos (vista por entidad). */
export function serieAcumulada(detalle: DetalleCodigo[]): { x: string; y: number }[] {
  const porAnio = new Map<number, number>();
  for (const d of detalle) {
    if (d.cuenta_codigo !== 'Sí' || !d.fecha_publicacion) continue;
    const a = Number(d.fecha_publicacion.slice(0, 4));
    porAnio.set(a, (porAnio.get(a) ?? 0) + 1);
  }
  let acc = 0;
  return [...porAnio.keys()].sort((a, b) => a - b).map((a) => ({ x: String(a), y: (acc += porAnio.get(a) ?? 0) }));
}
