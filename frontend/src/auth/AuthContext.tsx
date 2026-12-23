import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { Permiso, UsuarioPlataforma } from './types';
import { AuthContext } from './useAuth';

/**
 * Sesión de la plataforma.
 *
 * Etapa actual (frontend): sesión de DEMOSTRACIÓN. Se elige un perfil y, para
 * enlaces, una entidad; no hay contraseñas ni verificación. Sirve para recorrer
 * las vistas restringidas y para que la arquitectura ya distinga accesos.
 *
 * Etapa de backend: `iniciarSesion` delegará en el proveedor de identidad
 * (Auth0, como en la captura SEAS) y el usuario se derivará de las claims del
 * token (rol, entidad). Las vistas no cambian: solo consumen `useAuth()`.
 */

const LLAVE = 'uppsna:sesion';

function leerSesion(): UsuarioPlataforma | null {
  try {
    const raw = sessionStorage.getItem(LLAVE);
    return raw ? (JSON.parse(raw) as UsuarioPlataforma) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioPlataforma | null>(leerSesion);

  const iniciarSesion = useCallback((u: UsuarioPlataforma) => {
    sessionStorage.setItem(LLAVE, JSON.stringify(u));
    setUsuario(u);
  }, []);

  const cerrarSesion = useCallback(() => {
    sessionStorage.removeItem(LLAVE);
    setUsuario(null);
  }, []);

  const puede = useCallback((permiso: Permiso) => !!usuario?.permisos.includes(permiso), [usuario]);

  const value = useMemo(() => ({ usuario, iniciarSesion, cerrarSesion, puede }), [usuario, iniciarSesion, cerrarSesion, puede]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

