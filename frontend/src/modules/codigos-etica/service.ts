import { CODIGOS_API_URL, IS_MOCK } from '@/config/env';
import { construirCsv, descargarArchivo } from '@/shared/lib/csv';
import { escribirMock, latencia, leerMock } from '@/shared/lib/mockStore';
import { claveNombre, limpiarNombre } from '@/shared/lib/text';
import { DocumentoNoDisponible } from '@/shared/lib/errores';
import { generarBaseCodigos, type BaseCodigos } from './data/semilla';
import type { AcuseEnvio, CodigoEtica, DetalleCodigo, EnteConfirmado, EstadoProceso, FilaVerificacion, ResultadoEstado, ResultadosCodigos } from './types';

/**
 * Servicio de Códigos de ética.
 *
 * Modo de prueba: reproduce en el navegador las reglas del backend Flask
 * original (app.py) sobre una base de prueba persistida en localStorage.
 * Etapa de backend: las mismas funciones llaman a los endpoints existentes
 * del aplicativo (`CODIGOS_API_URL`), que toman la entidad de la sesión.
 */

export class ErrorCodigos extends Error {}

const LLAVE = 'codigos-etica:base';

function leerBase(): BaseCodigos {
  return leerMock<BaseCodigos>(LLAVE, generarBaseCodigos);
}
function guardarBase(base: BaseCodigos) {
  escribirMock(LLAVE, base);
}
export const LLAVE_MOCK_CODIGOS = LLAVE;

async function api<T>(ruta: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${CODIGOS_API_URL}${ruta}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    ...init,
  });
  const cuerpo = await r.json().catch(() => ({}));
  if (!r.ok || cuerpo?.error) throw new ErrorCodigos(cuerpo?.error ?? 'No se pudo completar la operación.');
  return cuerpo as T;
}

function procesoCerrado(base: BaseCodigos, estado: string): boolean {
  return !!base.procesos.find((p) => p.estado === estado)?.cerrado;
}

/* ════════════════════════════ Resultados públicos ════════════════════════════ */

/** Agrega la base igual que `vista_resultados`, `vista_anios` y `/api/resultados`. */
function agregarResultados(codigos: CodigoEtica[], estados: string[]): ResultadosCodigos {
  const porEstado = new Map<string, CodigoEtica[]>();
  for (const c of codigos) porEstado.set(c.estado, [...(porEstado.get(c.estado) ?? []), c]);

  const filas: ResultadoEstado[] = estados.map((estado) => {
    const lista = porEstado.get(estado) ?? [];
    const detalle: DetalleCodigo[] = lista
      .map((c) => ({ nombre: c.nombre, cuenta_codigo: c.cuenta_codigo, link: c.link, fecha_publicacion: c.fecha_publicacion, cumple_lineamientos: c.cumple_lineamientos, num_instituciones: c.num_instituciones }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    return {
      entidad: estado,
      instituciones: lista.length,
      codigos_con_link: lista.filter((c) => !!c.link?.trim()).length,
      codigos_con_si: lista.filter((c) => c.cuenta_codigo === 'Sí').length,
      num_obligadas: lista.reduce((a, c) => a + (Number(c.num_instituciones) || 0), 0),
      detalle,
    };
  });

  // Códigos publicados acumulados por año de publicación
  const porAnio = new Map<number, number>();
  for (const c of codigos) {
    if (c.cuenta_codigo !== 'Sí' || !c.fecha_publicacion) continue;
    const anio = Number(c.fecha_publicacion.slice(0, 4));
    if (anio) porAnio.set(anio, (porAnio.get(anio) ?? 0) + 1);
  }
  const años = [...porAnio.keys()].sort((a, b) => a - b);
  let acumulado = 0;
  const valores = años.map((a) => (acumulado += porAnio.get(a) ?? 0));

  return {
    total_codigos: filas.reduce((a, f) => a + f.codigos_con_si, 0),
    años,
    valores,
    mapa: Object.fromEntries(filas.map((f) => [f.entidad, f.codigos_con_link])),
    estados: filas,
  };
}

export async function obtenerResultadosCodigos(): Promise<ResultadosCodigos> {
  if (!IS_MOCK) return api<ResultadosCodigos>('/api/resultados', { method: 'GET' });
  const base = leerBase();
  const estados = [...new Set(base.catalogo.map((i) => i.entidad_nombre))];
  return latencia(agregarResultados(base.codigos, estados), 220);
}

/** Descarga de datos del tablero público: mismas columnas que la tabla codigos_etica. */
export function descargarResultadosCsv(datos: ResultadosCodigos) {
  const filas: (string | number | null)[][] = [];
  for (const e of datos.estados) {
    if (!e.detalle.length) {
      filas.push([e.entidad, '', '', '', '', '', '']);
      continue;
    }
    for (const d of e.detalle) filas.push([e.entidad, d.nombre, d.cuenta_codigo, d.link, d.fecha_publicacion ?? '', d.cumple_lineamientos, d.num_instituciones ?? '']);
  }
  descargarArchivo(
    construirCsv(['estado', 'nombre', 'cuenta_codigo', 'link', 'fecha_publicacion', 'cumple_lineamientos', 'num_instituciones'], filas),
    'codigos_etica_resultados.csv',
  );
}

/* ════════════════════════ Paso 1 · Verificación de entes ════════════════════════ */

export interface BootstrapInstituciones {
  entes: EnteConfirmado[];
  /** Llaves (claveNombre) de los entes que ya tienen su código validado. */
  estatus: string[];
  cerrado: boolean;
}

export async function bootstrapInstituciones(estado: string): Promise<BootstrapInstituciones> {
  if (!IS_MOCK) {
    const r = await api<{ instituciones: { data: EnteConfirmado[] }; estatus: string[]; cerrado: boolean }>('/bootstrap-instituciones', { method: 'GET' });
    return { entes: r.instituciones.data, estatus: r.estatus, cerrado: r.cerrado };
  }
  const base = leerBase();
  let entes = base.entes.filter((e) => e.estado === estado);
  if (!entes.length) {
    // Primera vez: se copia el catálogo base a entes_confirmados
    const nuevos = base.catalogo
      .filter((i) => i.entidad_nombre === estado)
      .map<EnteConfirmado>((i) => ({
        id: crypto.randomUUID(),
        estado,
        nombre: limpiarNombre(i.nombre),
        poder_gobierno: i.poder_gobierno,
        confirmado: false,
        verificado: false,
        institucion_id: i.id,
        es_nueva: false,
      }));
    base.entes.push(...nuevos);
    guardarBase(base);
    entes = nuevos;
  }
  const estatus = base.codigos.filter((c) => c.estado === estado).map((c) => claveNombre(c.nombre));
  return latencia({ entes: structuredClone(entes), estatus, cerrado: procesoCerrado(base, estado) }, 260);
}

/** Guarda la verificación con las mismas reglas que `/guardar-validacion`. */
export async function guardarVerificacion(estado: string, filas: FilaVerificacion[], eliminados: string[]): Promise<void> {
  if (!IS_MOCK) {
    await api('/guardar-validacion', { method: 'POST', body: JSON.stringify({ filas, eliminados }) });
    return;
  }
  const base = leerBase();
  if (procesoCerrado(base, estado)) throw new ErrorCodigos('El proceso ya fue enviado y está cerrado.');

  // 1. Eliminaciones por id (y su código de ética asociado, por nombre)
  for (const id of eliminados) {
    const ente = base.entes.find((e) => e.estado === estado && e.id === id);
    if (!ente) continue;
    base.codigos = base.codigos.filter((c) => !(c.estado === estado && c.nombre === ente.nombre));
    base.entes = base.entes.filter((e) => e !== ente);
  }

  // 2. Duplicados en lo enviado
  const conteo = new Map<string, number>();
  for (const f of filas) {
    const n = limpiarNombre(f.nombre);
    if (n) conteo.set(n, (conteo.get(n) ?? 0) + 1);
  }
  const duplicados = [...conteo].filter(([, c]) => c > 1).map(([n]) => `«${n}»`);
  if (duplicados.length) {
    throw new ErrorCodigos(`Hay registros duplicados en la lista: ${duplicados.join(', ')}. Cada institución debe tener un nombre único. Elimine o renombre los duplicados antes de guardar.`);
  }

  // 3–4. Renombres (verificando choques) y 5–6. altas/actualizaciones por (estado, nombre)
  for (const f of filas) {
    const nombre = limpiarNombre(f.nombre);
    const original = limpiarNombre(f.nombreOriginal);
    if (!nombre) continue;
    const esNuevo = f.id.startsWith('nuevo_');
    if (!esNuevo && original && original !== nombre) {
      if (base.entes.some((e) => e.estado === estado && e.nombre === nombre)) {
        throw new ErrorCodigos(`No se puede renombrar «${original}» a «${nombre}»: ya existe otra institución con ese nombre en la entidad.`);
      }
      base.codigos.forEach((c) => {
        if (c.estado === estado && c.nombre === original) c.nombre = nombre;
      });
      const ente = base.entes.find((e) => e.estado === estado && e.nombre === original);
      if (ente) Object.assign(ente, { nombre, poder_gobierno: f.poderGobierno, confirmado: f.confirmado, verificado: f.verificado });
      continue;
    }
    const existente = base.entes.find((e) => e.estado === estado && e.nombre === nombre);
    if (existente) Object.assign(existente, { poder_gobierno: f.poderGobierno, confirmado: f.confirmado, verificado: f.verificado });
    else
      base.entes.push({ id: crypto.randomUUID(), estado, nombre, poder_gobierno: f.poderGobierno, confirmado: f.confirmado, verificado: f.verificado, institucion_id: null, es_nueva: true });
  }
  guardarBase(base);
  await latencia(null, 350);
}

export async function hayEntesVerificados(estado: string): Promise<boolean> {
  if (!IS_MOCK) return (await api<{ hay: boolean }>('/hay-entes-confirmados', { method: 'GET' })).hay;
  return latencia(leerBase().entes.some((e) => e.estado === estado && e.verificado), 120);
}

export function descargarInstitucionesCsv(estado: string, entes: EnteConfirmado[]) {
  const filas = entes.map((e) => [e.nombre, e.poder_gobierno, e.confirmado ? 'Sí' : 'Sin verificar', e.verificado ? 'Sí' : 'No']);
  descargarArchivo(construirCsv(['Nombre', 'Poder de Gobierno', 'Confirmado', 'Verificado'], filas), `instituciones_verificadas_${claveNombre(estado)}.csv`);
}

/* ════════════════════════ Paso 2 · Validación de códigos ════════════════════════ */

export interface BootstrapCodigos {
  instituciones: { nombre: string; poderGobierno: string }[];
  /** Códigos guardados por llave (claveNombre). */
  datos: Record<string, CodigoEtica>;
  cerrado: boolean;
}

export async function bootstrapCodigos(estado: string): Promise<BootstrapCodigos> {
  if (!IS_MOCK) return api<BootstrapCodigos>('/bootstrap-codigos', { method: 'GET' });
  const base = leerBase();
  const instituciones = base.entes.filter((e) => e.estado === estado && e.verificado).map((e) => ({ nombre: e.nombre, poderGobierno: e.poder_gobierno }));
  const datos = Object.fromEntries(base.codigos.filter((c) => c.estado === estado).map((c) => [claveNombre(c.nombre), structuredClone(c)]));
  return latencia({ instituciones, datos, cerrado: procesoCerrado(base, estado) }, 260);
}

/** Alta/actualización por (estado, nombre), igual que `/guardar-validacion-codigos`. */
export async function guardarCodigos(estado: string, registros: Omit<CodigoEtica, 'estado'>[]): Promise<number> {
  if (!IS_MOCK) return (await api<{ guardados: number }>('/guardar-validacion-codigos', { method: 'POST', body: JSON.stringify(registros) })).guardados;
  const base = leerBase();
  if (procesoCerrado(base, estado)) throw new ErrorCodigos('Proceso cerrado.');
  const vistos = new Map<string, CodigoEtica>();
  for (const f of registros) {
    const nombre = limpiarNombre(f.nombre);
    if (!nombre) continue;
    vistos.set(nombre, {
      estado,
      nombre,
      cuenta_codigo: limpiarNombre(f.cuenta_codigo) as CodigoEtica['cuenta_codigo'],
      link: limpiarNombre(f.link),
      fecha_publicacion: limpiarNombre(f.fecha_publicacion) || null,
      cumple_lineamientos: limpiarNombre(f.cumple_lineamientos) as CodigoEtica['cumple_lineamientos'],
      num_instituciones: Number.isFinite(Number(f.num_instituciones)) ? Math.trunc(Number(f.num_instituciones)) : 0,
    });
  }
  for (const reg of vistos.values()) {
    const i = base.codigos.findIndex((c) => c.estado === estado && c.nombre === reg.nombre);
    if (i >= 0) base.codigos[i] = reg;
    else base.codigos.push(reg);
  }
  guardarBase(base);
  await latencia(null, 300);
  return vistos.size;
}

export function descargarCodigosCsv(estado: string, registros: CodigoEtica[]) {
  const filas = registros.map((r) => [r.nombre, r.cuenta_codigo, r.link, r.fecha_publicacion ?? '', r.cumple_lineamientos, r.num_instituciones || '']);
  descargarArchivo(
    construirCsv(['Institución', '¿Cuenta con código?', 'Liga', 'Fecha de publicación', '¿Cumple lineamientos?', 'Núm. instituciones obligadas'], filas),
    `codigos_etica_cotejo_${claveNombre(estado)}.csv`,
  );
}

/* ═════════════════════════ Paso 3 · Envío y acuse ═════════════════════════ */

async function folioDe(texto: string): Promise<string> {
  const datos = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest('SHA-256', datos);
  return [...new Uint8Array(hash)]
    .slice(0, 4)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

/** Cierra el proceso de la entidad y devuelve los datos del acuse (`/enviar-validacion`). */
export async function enviarValidacion(estado: string): Promise<AcuseEnvio> {
  if (!IS_MOCK) return api<AcuseEnvio>('/enviar-validacion', { method: 'POST' });
  const base = leerBase();
  if (procesoCerrado(base, estado)) throw new ErrorCodigos('El proceso ya fue enviado.');
  const verificados = base.entes.filter((e) => e.estado === estado && e.verificado).map((e) => e.nombre);
  if (!verificados.length) throw new ErrorCodigos('No hay entes verificados.');
  const capturados = base.codigos.filter((c) => c.estado === estado);
  if (!capturados.length) throw new ErrorCodigos('Guarde la información antes de enviar.');

  // Los entes verificados sin captura se registran como "No se recibió información"
  const revisados = new Set(capturados.map((c) => c.nombre));
  for (const nombre of verificados) {
    if (!revisados.has(nombre)) {
      base.codigos.push({ estado, nombre, cuenta_codigo: 'No se recibió información', link: '', fecha_publicacion: null, cumple_lineamientos: '', num_instituciones: 0 });
    }
  }
  const fecha = new Date().toISOString();
  const folio = await folioDe(`${estado}|${fecha}`);
  const proceso: EstadoProceso = { estado, cerrado: true, folio, fecha_envio: fecha };
  base.procesos = [...base.procesos.filter((p) => p.estado !== estado), proceso];
  guardarBase(base);

  const detalle = base.codigos
    .filter((c) => c.estado === estado)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map(({ nombre, cuenta_codigo, link, num_instituciones }) => ({ nombre, cuenta_codigo, link, num_instituciones }));
  await latencia(null, 600);
  return { estado, folio, fecha, totalInstituciones: verificados.length, totalConCodigo: detalle.filter((d) => d.cuenta_codigo === 'Sí').length, detalle };
}

export async function obtenerProceso(estado: string): Promise<EstadoProceso | null> {
  if (!IS_MOCK) {
    const r = await api<{ cerrado: boolean }>('/proceso-cerrado', { method: 'GET' });
    return { estado, cerrado: r.cerrado, folio: null, fecha_envio: null };
  }
  return latencia(leerBase().procesos.find((p) => p.estado === estado) ?? null, 120);
}

/** Datos del acuse de un proceso ya cerrado (para volver a descargarlo). */
export async function acuseDeProceso(estado: string): Promise<AcuseEnvio | null> {
  const base = leerBase();
  const p = base.procesos.find((x) => x.estado === estado && x.cerrado);
  if (!p?.folio) return null;
  const detalle = base.codigos
    .filter((c) => c.estado === estado)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map(({ nombre, cuenta_codigo, link, num_instituciones }) => ({ nombre, cuenta_codigo, link, num_instituciones }));
  return {
    estado,
    folio: p.folio,
    fecha: p.fecha_envio ?? '',
    totalInstituciones: base.entes.filter((e) => e.estado === estado && e.verificado).length,
    totalConCodigo: detalle.filter((d) => d.cuenta_codigo === 'Sí').length,
    detalle,
  };
}

/** Solo en modo de prueba: reabre un proceso cerrado para volver a recorrer el flujo. */
export async function reabrirProcesoPrueba(estado: string): Promise<void> {
  if (!IS_MOCK) throw new ErrorCodigos('Operación no disponible.');
  const base = leerBase();
  base.procesos = base.procesos.filter((p) => p.estado !== estado);
  guardarBase(base);
  await latencia(null, 150);
}

/* ═════════════════════════ Informe de seguimiento ═════════════════════════ */

export const INFORME_CODIGOS = {
  titulo: 'Informe de seguimiento a la emisión de códigos de ética',
  descripcion: 'Primer informe de seguimiento',
  ejercicio: 2026,
  bucket: 'informe',
  archivo: 'Informe_CE_vf_28.10.26.pdf',
  nombreDescarga: 'Informe_Seguimiento_Codigos_de_Etica.pdf',
} as const;

/** URL del informe (`/informe/ver` o `/informe/descargar` del aplicativo original). */
export async function enlaceInformeCodigos(modo: 'ver' | 'descargar'): Promise<string> {
  if (IS_MOCK) {
    await latencia(null, 250);
    throw new DocumentoNoDisponible(
      `Modo de prueba: «${INFORME_CODIGOS.nombreDescarga}» se entregará desde el almacenamiento institucional (bucket «${INFORME_CODIGOS.bucket}») al conectar el backend.`,
    );
  }
  return `${CODIGOS_API_URL}/informe/${modo}`;
}
