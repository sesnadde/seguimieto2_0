// Fachada: la plataforma elige la implementación según VITE_DATA_SOURCE.
// Las vistas y hooks importan siempre desde aquí, como en el aplicativo original.
import { IS_MOCK } from '@/config/env';
import * as supabase from './supabase/reports';
import * as prueba from './mock/reports';

const impl = IS_MOCK ? prueba : supabase;

export const getSeedForm = impl.getSeedForm;
export const getLatestReportedPeriodoId = impl.getLatestReportedPeriodoId;
export const getReports = impl.getReports;
export const getReport = impl.getReport;
export const saveReport = impl.saveReport;
export const submitReport = impl.submitReport;
export const updateComentariosAdmin = impl.updateComentariosAdmin;
export const reopenReport = impl.reopenReport;
export { ReportConflictError } from './errors';
