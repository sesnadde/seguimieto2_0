// Fachada: la plataforma elige la implementación según VITE_DATA_SOURCE.
// Las vistas y hooks importan siempre desde aquí, como en el aplicativo original.
import { IS_MOCK } from '@/config/env';
import * as supabase from './supabase/periodos';
import * as prueba from './mock/periodos';

const impl = IS_MOCK ? prueba : supabase;

export const getPeriodos = impl.getPeriodos;
export const getArchivedPeriodos = impl.getArchivedPeriodos;
export const getActivePeriodo = impl.getActivePeriodo;
export const createPeriodo = impl.createPeriodo;
export const deletePeriodo = impl.deletePeriodo;
export const restorePeriodo = impl.restorePeriodo;
export const setActivePeriodo = impl.setActivePeriodo;
