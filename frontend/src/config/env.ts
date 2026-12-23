/**
 * Configuración de entorno. Un solo lugar decide de dónde vienen los datos:
 *
 *  - `mock`     → datos de prueba en el navegador (predeterminado). Las escrituras
 *                 se guardan en localStorage para que los flujos de captura se
 *                 puedan recorrer completos sin backend.
 *  - `supabase` → servicios reales. Se habilita en la etapa de backend.
 */
export type DataSource = 'mock' | 'supabase';

const raw = (import.meta.env.VITE_DATA_SOURCE ?? 'mock') as string;

const DATA_SOURCE: DataSource = raw === 'supabase' ? 'supabase' : 'mock';
export const IS_MOCK = DATA_SOURCE === 'mock';

/** Prefijo de las llaves de localStorage del modo de prueba. */
export const MOCK_STORAGE_PREFIX = 'uppsna:mock:';

/**
 * URL base del servicio de Códigos de ética (aplicativo Flask original). En la
 * etapa de backend la captura y los resultados consumen sus mismos endpoints
 * (`/api/resultados`, `/bootstrap-instituciones`, `/guardar-validacion`, …).
 */
export const CODIGOS_API_URL = ((import.meta.env.VITE_CODIGOS_API_URL as string | undefined) ?? '').replace(/\/$/, '');

/** URL base de las funciones de servidor del tablero SESEA (`/api/descargar`, datos). */
export const SESEA_API_URL = ((import.meta.env.VITE_SESEA_API_URL as string | undefined) ?? '').replace(/\/$/, '');
