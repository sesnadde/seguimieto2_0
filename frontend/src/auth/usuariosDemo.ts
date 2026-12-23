import type { Permiso, Rol, UsuarioPlataforma } from './types';
import { entidadPorId } from '@/shared/data/entidades';

/** Perfiles de DEMOSTRACIÓN (etapa sin proveedor de identidad). */
const PERMISOS_POR_ROL: Record<Rol, Permiso[]> = {
  admin: ['captura:seas', 'captura:codigos-etica', 'documentos'],
  enlace: ['captura:seas', 'captura:codigos-etica', 'documentos'],
};

export function crearUsuarioDemo(rol: Rol, entidadId?: string): UsuarioPlataforma {
  const entidad = entidadPorId(entidadId);
  if (rol === 'admin') {
    return {
      id: 'demo-admin',
      nombre: 'Administración SESNA (demostración)',
      correo: 'admin.demo@uppsna.local',
      rol,
      permisos: PERMISOS_POR_ROL.admin,
      demo: true,
    };
  }
  return {
    id: `demo-enlace-${entidad?.id ?? 'sin-entidad'}`,
    nombre: `Enlace ${entidad?.nombre ?? ''} (demostración)`.replace('  ', ' '),
    correo: `enlace.${(entidad?.id ?? 'x').toLowerCase()}@uppsna.local`,
    rol,
    entidadId: entidad?.id,
    permisos: PERMISOS_POR_ROL.enlace,
    demo: true,
  };
}
