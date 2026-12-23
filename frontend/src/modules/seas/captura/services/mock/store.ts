import { escribirMock, latencia, leerMock } from '@/shared/lib/mockStore';
import { ESTADOS } from '../../data/estados';
import { ESTRUCTURA_SEA, type EstructuraSEA } from '../../data/estructura';
import { MOCK_REPORTS } from '../../data/mockReports';
import { PERIODOS } from '../../data/periodos';
import { calcularConsolidacion } from '../../lib/scoring';
import type { Estado, Periodo } from '../../types';
import type { ReporteRow } from '../supabase/reports';

/**
 * Base de prueba de la captura SEAS: las mismas tablas que usa la versión
 * Supabase (estados, periodos, estructura_sea, reportes, profiles), sembradas
 * con los datos de prueba del propio aplicativo (data/*.ts) y persistidas en
 * localStorage. Solo la usan los servicios de services/mock.
 */
export interface FilaReporte extends ReporteRow {
  puntaje: number;
  nivel: string;
}

export interface BaseSeas {
  version: 1;
  estados: Estado[];
  periodos: (Periodo & { archivado: boolean })[];
  estructura: EstructuraSEA;
  reportes: FilaReporte[];
}

const LLAVE = 'seas-captura:base';

function sembrar(): BaseSeas {
  return {
    version: 1,
    estados: structuredClone(ESTADOS),
    periodos: PERIODOS.map((p) => ({ ...p, archivado: false })),
    estructura: structuredClone(ESTRUCTURA_SEA),
    // Los reportes «sin iniciar» no tienen fila en la base (así se comporta la tabla real).
    reportes: MOCK_REPORTS.filter((r) => r.status !== 'sin_iniciar').map((r, i) => {
      const { puntaje, nivel } = calcularConsolidacion(r.formData.bloque_j);
      return {
        estado_id: r.estadoId,
        periodo_id: r.periodoId,
        status: r.status,
        progreso: r.progreso,
        form_data: r.formData,
        ultimo_guardado: r.ultimo_guardado,
        fecha_envio: r.fecha_envio,
        comentarios_admin: r.comentarios_admin,
        updated_at: new Date(Date.UTC(2026, 3, 1, 12, 0, i)).toISOString(),
        puntaje,
        nivel,
      };
    }),
  };
}

export function leer(): BaseSeas {
  return leerMock<BaseSeas>(LLAVE, sembrar);
}

export function guardar(base: BaseSeas): void {
  escribirMock(LLAVE, base);
}

/** Marca de versión estrictamente creciente (equivalente al trigger de updated_at). */
export function nuevaVersion(anterior?: string | null): string {
  const ahora = Date.now();
  const previo = anterior ? Date.parse(anterior) : 0;
  return new Date(Math.max(ahora, previo + 1)).toISOString();
}

export const red = <T,>(valor: T, ms = 160) => latencia(structuredClone(valor), ms);
