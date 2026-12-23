// Fachada: la plataforma elige la implementación según VITE_DATA_SOURCE.
// Las vistas y hooks importan siempre desde aquí, como en el aplicativo original.
import { IS_MOCK } from '@/config/env';
import * as supabase from './supabase/profiles';
import * as prueba from './mock/profiles';

const impl = IS_MOCK ? prueba : supabase;

export const getReporterProfiles = impl.getReporterProfiles;
export type { ReporterProfile } from './supabase/profiles';
