import { emptyFormData } from '../../data/mockReports';
import { deriveStatuses } from '../../lib/completeness';
import { calcularConsolidacion } from '../../lib/scoring';
import type { EstructuraEstado } from '../../data/estructura';
import type { FormData, MockReport, NivelConsolidacion } from '../../types';
import { ReportConflictError } from '../errors';
import { toReport } from '../supabase/reports';
import { getPeriodos } from './periodos';
import { guardar, leer, nuevaVersion, red, type FilaReporte } from './store';

/**
 * Reportes en modo de prueba. Replica la semántica de services/supabase/reports.ts:
 * concurrencia optimista por `updated_at`, no degradar un reporte enviado,
 * arrastre de respuestas del período anterior y reapertura por el admin.
 */

const EST_VACIA: EstructuraEstado = { cs: 0, cpc: 0, cc: 0, crsf: 0, st: 0 };

type WriteFields = {
  status: MockReport['status'];
  progreso: number;
  puntaje: number;
  nivel: NivelConsolidacion;
  ultimo_guardado: string;
  fecha_envio?: string;
};

function buscar(filas: FilaReporte[], estadoId: string, periodoId: string) {
  return filas.findIndex((r) => r.estado_id === estadoId && r.periodo_id === periodoId);
}

function writeReport(estadoId: string, periodoId: string, formData: FormData, fields: WriteFields, expectedUpdatedAt: string | null | undefined): Promise<MockReport> {
  const base = leer();
  const i = buscar(base.reportes, estadoId, periodoId);

  if (expectedUpdatedAt) {
    // UPDATE … WHERE updated_at = esperado: 0 filas ⇒ conflicto
    if (i < 0 || base.reportes[i].updated_at !== expectedUpdatedAt) return Promise.reject(new ReportConflictError());
    const fila = base.reportes[i];
    base.reportes[i] = { ...fila, ...fields, form_data: formData, fecha_envio: fields.fecha_envio ?? fila.fecha_envio, updated_at: nuevaVersion(fila.updated_at) };
    guardar(base);
    return red(toReport(base.reportes[i], base.estructura));
  }

  // INSERT: si ya existe la fila (otra sesión la creó primero) ⇒ conflicto (unique_violation)
  if (i >= 0) return Promise.reject(new ReportConflictError());
  const fila: FilaReporte = {
    estado_id: estadoId,
    periodo_id: periodoId,
    form_data: formData,
    comentarios_admin: '',
    fecha_envio: fields.fecha_envio ?? null,
    ...fields,
    updated_at: nuevaVersion(),
  };
  base.reportes.push(fila);
  guardar(base);
  return red(toReport(fila, base.estructura));
}

async function emptyForm(estadoId: string, periodoId: string): Promise<FormData> {
  const titular = leer().estados.find((e) => e.id === estadoId)?.titular ?? '';
  return emptyFormData(estadoId, titular, periodoId);
}

const SEED_FLOOR_PERIODO_ID = '2026-Q1';

export async function getSeedForm(estadoId: string, periodoId: string): Promise<FormData> {
  const periodos = await getPeriodos();
  const current = periodos.find((p) => p.id === periodoId);
  const floor = periodos.find((p) => p.id === SEED_FLOOR_PERIODO_ID);
  if (current && floor) {
    const previos = periodos
      .filter((p) => p.fecha_cierre < current.fecha_cierre && p.fecha_cierre >= floor.fecha_cierre)
      .sort((a, b) => b.fecha_cierre.localeCompare(a.fecha_cierre));
    for (const p of previos) {
      const prev = await getReport(estadoId, p.id);
      if (prev && prev.status !== 'sin_iniciar') {
        const carried = structuredClone(prev.formData);
        carried.bloque_a = (await emptyForm(estadoId, periodoId)).bloque_a;
        carried.revisados = [];
        return carried;
      }
    }
  }
  return emptyForm(estadoId, periodoId);
}

export async function getLatestReportedPeriodoId(): Promise<string | null> {
  const periodos = await getPeriodos();
  const conReportes = new Set(leer().reportes.map((r) => r.periodo_id));
  const latest = periodos.find((p) => conReportes.has(p.id));
  return latest?.id ?? periodos[0]?.id ?? null;
}

export async function getReports(periodoId: string): Promise<MockReport[]> {
  const base = leer();
  return red(base.reportes.filter((r) => r.periodo_id === periodoId).map((r) => toReport(r, base.estructura)));
}

export async function getReport(estadoId: string, periodoId: string): Promise<MockReport | null> {
  const base = leer();
  const i = buscar(base.reportes, estadoId, periodoId);
  return red(i < 0 ? null : toReport(base.reportes[i], base.estructura), 120);
}

export async function saveReport(estadoId: string, periodoId: string, formData: FormData, expectedUpdatedAt?: string | null): Promise<MockReport> {
  const base = leer();
  const existing = base.reportes[buscar(base.reportes, estadoId, periodoId)];
  const enviado = existing?.status === 'enviado';
  const status: MockReport['status'] = enviado ? 'enviado' : 'borrador';
  const { progreso } = deriveStatuses(formData, base.estructura[estadoId] ?? EST_VACIA);
  const { puntaje, nivel } = calcularConsolidacion(formData.bloque_j);
  return writeReport(estadoId, periodoId, formData, { status, progreso: enviado ? 100 : progreso, puntaje, nivel, ultimo_guardado: new Date().toISOString() }, expectedUpdatedAt);
}

export async function submitReport(estadoId: string, periodoId: string, formData: FormData, expectedUpdatedAt?: string | null): Promise<MockReport> {
  const now = new Date().toISOString();
  const { puntaje, nivel } = calcularConsolidacion(formData.bloque_j);
  return writeReport(estadoId, periodoId, formData, { status: 'enviado', progreso: 100, puntaje, nivel, ultimo_guardado: now, fecha_envio: now }, expectedUpdatedAt);
}

export async function updateComentariosAdmin(estadoId: string, periodoId: string, comentarios: string, expectedUpdatedAt: string | null): Promise<MockReport> {
  const base = leer();
  const i = buscar(base.reportes, estadoId, periodoId);
  if (i < 0 || base.reportes[i].updated_at !== expectedUpdatedAt) throw new ReportConflictError();
  base.reportes[i] = { ...base.reportes[i], comentarios_admin: comentarios, updated_at: nuevaVersion(base.reportes[i].updated_at) };
  guardar(base);
  return red(toReport(base.reportes[i], base.estructura));
}

export async function reopenReport(estadoId: string, periodoId: string, expectedUpdatedAt: string | null): Promise<MockReport> {
  const base = leer();
  const i = buscar(base.reportes, estadoId, periodoId);
  const fila = base.reportes[i];
  if (i < 0 || fila.status !== 'enviado' || fila.updated_at !== expectedUpdatedAt) throw new ReportConflictError();
  base.reportes[i] = { ...fila, status: 'borrador', fecha_envio: null, updated_at: nuevaVersion(fila.updated_at) };
  guardar(base);
  return red(toReport(base.reportes[i], base.estructura));
}
