import { leer, red } from './store';
import type { ReporterProfile } from '../supabase/profiles';

// Enlaces de prueba (en la base real: tabla profiles con role = 'reporter').
export async function getReporterProfiles(): Promise<ReporterProfile[]> {
  return red(leer().estados.map((e) => ({ estadoId: e.id, nombre: `Enlace de prueba (${e.abrev})` })));
}
