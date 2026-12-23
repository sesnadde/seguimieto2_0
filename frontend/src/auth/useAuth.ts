import { createContext, useContext } from 'react';
import type { Permiso, UsuarioPlataforma } from './types';

export interface AuthContextValue {
  usuario: UsuarioPlataforma | null;
  iniciarSesion: (u: UsuarioPlataforma) => void;
  cerrarSesion: () => void;
  puede: (permiso: Permiso) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/** Sesión activa y permisos. Las vistas solo dependen de este hook. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
