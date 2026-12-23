// Fachada: la plataforma elige la implementación según VITE_DATA_SOURCE.
// Las vistas y hooks importan siempre desde aquí, como en el aplicativo original.
import { IS_MOCK } from '@/config/env';
import * as supabase from './supabase/estructura';
import * as prueba from './mock/estructura';

const impl = IS_MOCK ? prueba : supabase;

export const getEstructura = impl.getEstructura;
export const updateEstructura = impl.updateEstructura;
