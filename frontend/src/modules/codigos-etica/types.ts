/**
 * Modelo de datos de Códigos de ética. Reproduce las tablas del aplicativo
 * original (ArieBrito/reporte-codigos-etica) para que la integración con su
 * backend no requiera transformar datos:
 *  - instituciones      catálogo base por entidad
 *  - entes_confirmados  verificación de entes obligados (paso 1)
 *  - codigos_etica      validación de códigos por ente (paso 2)
 *  - estados_proceso    cierre del proceso y acuse (paso 3)
 */

export type Poder = 'Ejecutivo' | 'Legislativo' | 'Judicial' | 'Autonomo' | 'Municipio' | 'Otro';

export const PODERES: { id: Poder; label: string }[] = [
  { id: 'Ejecutivo', label: 'Poder Ejecutivo' },
  { id: 'Legislativo', label: 'Poder Legislativo' },
  { id: 'Judicial', label: 'Poder Judicial' },
  { id: 'Autonomo', label: 'Organismos Autónomos' },
  { id: 'Municipio', label: 'Municipios' },
  { id: 'Otro', label: 'Otro' },
];

export interface Institucion {
  id: number;
  entidad_nombre: string;
  nombre: string;
  poder_gobierno: Poder;
}

export interface EnteConfirmado {
  id: string;
  estado: string;
  nombre: string;
  poder_gobierno: Poder | string;
  confirmado: boolean;
  verificado: boolean;
  institucion_id: number | null;
  es_nueva: boolean;
}

export type RespuestaCuenta = 'Sí' | 'No' | 'No se recibió información';
export type RespuestaCumple = 'Sí' | 'No';

export interface CodigoEtica {
  estado: string;
  nombre: string;
  cuenta_codigo: RespuestaCuenta | '';
  link: string;
  fecha_publicacion: string | null;
  cumple_lineamientos: RespuestaCumple | '';
  num_instituciones: number;
}

export interface EstadoProceso {
  estado: string;
  cerrado: boolean;
  folio: string | null;
  fecha_envio: string | null;
}

/** Fila que envía la vista de verificación (paso 1), igual que el formulario original. */
export interface FilaVerificacion {
  id: string;
  nombre: string;
  nombreOriginal: string;
  poderGobierno: string;
  confirmado: boolean;
  verificado: boolean;
}

/* ── Resultados públicos: forma de /api/resultados ── */

export interface DetalleCodigo {
  nombre: string;
  cuenta_codigo: RespuestaCuenta | '';
  link: string;
  fecha_publicacion: string | null;
  cumple_lineamientos: RespuestaCumple | '';
  num_instituciones: number | null;
}

export interface ResultadoEstado {
  entidad: string;
  instituciones: number;
  codigos_con_link: number;
  codigos_con_si: number;
  num_obligadas: number;
  detalle: DetalleCodigo[];
}

export interface ResultadosCodigos {
  total_codigos: number;
  años: number[];
  valores: number[];
  mapa: Record<string, number>;
  estados: ResultadoEstado[];
}

export interface AcuseEnvio {
  estado: string;
  folio: string;
  fecha: string;
  totalInstituciones: number;
  totalConCodigo: number;
  detalle: Pick<CodigoEtica, 'nombre' | 'cuenta_codigo' | 'link' | 'num_instituciones'>[];
}
