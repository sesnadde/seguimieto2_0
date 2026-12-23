import { IS_MOCK, SESEA_API_URL } from '@/config/env';
import { latencia } from '@/shared/lib/mockStore';
import { DocumentoNoDisponible } from '@/shared/lib/errores';
export { DocumentoNoDisponible };
import { objetosACsvCompacto, descargarArchivo } from '@/shared/lib/csv';
import { nombreDocumento, type TipoDocumento } from './lib/constants';
import type { FichasEspeciales, FilaDatos } from './lib/types';
import fichas from './data/fichasEspeciales.json';

/**
 * Servicio de datos del tablero de resultados SEAS.
 *
 * Contrato con el backend (equivalente al de sesnadde/tablero-sesea):
 *  - Datos:      tabla `dashboard_sesea` (una fila por entidad y trimestre).
 *  - Base CSV:   GET /api/descargar?tipo=datos
 *  - PDF:        GET /api/descargar?tipo=informe|fichas&anio=AAAA&trimestre=T
 *                → { url } enlace firmado al bucket `Archivos`.
 *
 * En modo de prueba los datos vienen de una muestra local generada a partir
 * del Excel del 3.er trimestre de 2026 del repositorio original.
 */

export async function obtenerFilasSesea(): Promise<FilaDatos[]> {
  if (IS_MOCK) {
    const { default: muestra } = await import('./data/muestra-dashboard-sesea.json');
    return latencia(muestra.filas as unknown as FilaDatos[], 250);
  }
  const r = await fetch(`${SESEA_API_URL}/api/datos`);
  if (!r.ok) throw new Error('No se pudo consultar dashboard_sesea.');
  return r.json();
}

export function fichasEspeciales(): FichasEspeciales {
  return fichas as FichasEspeciales;
}

export async function descargarBaseSesea(filas: FilaDatos[]): Promise<void> {
  if (IS_MOCK) {
    descargarArchivo(objetosACsvCompacto(filas as unknown as Record<string, unknown>[]), 'dashboard_sesea.csv');
    return;
  }
  const r = await fetch(`${SESEA_API_URL}/api/descargar?tipo=datos`);
  if (!r.ok) throw new Error('No se pudo preparar la descarga.');
  descargarArchivo(await r.blob(), 'dashboard_sesea.csv');
}

/** Devuelve el enlace de descarga del PDF del periodo. */
export async function enlaceDocumentoSesea(tipo: TipoDocumento, anio: number, trimestre: number): Promise<string> {
  const nombre = nombreDocumento(tipo, anio, trimestre);
  if (IS_MOCK) {
    await latencia(null, 300);
    throw new DocumentoNoDisponible(
      `Modo de prueba: «${nombre}» se descargará del almacenamiento institucional (bucket «Archivos») cuando se conecte el backend.`,
    );
  }
  const params = new URLSearchParams({ tipo, anio: String(anio), trimestre: String(trimestre) });
  const r = await fetch(`${SESEA_API_URL}/api/descargar?${params}`);
  if (r.status === 404) throw new DocumentoNoDisponible('No hay documento disponible para este periodo.');
  if (!r.ok) throw new Error('No se pudo preparar la descarga, intenta de nuevo.');
  return ((await r.json()) as { url: string }).url;
}
