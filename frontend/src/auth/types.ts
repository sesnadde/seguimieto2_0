/**
 * Modelo de acceso de la plataforma.
 *
 * Dos niveles generales:
 *  - Público: tableros de resultados y sesiones. No requiere sesión.
 *  - Restringido: tableros de captura y repositorio de documentos. Requiere
 *    sesión y el permiso correspondiente.
 *
 * Roles heredados de los aplicativos originales:
 *  - `admin`  → personal de la SESNA (en la captura SEAS: rol "admin").
 *  - `enlace` → persona enlace de una Secretaría Ejecutiva estatal, ligada a una
 *               entidad (en SEAS: rol "reporter"; en Códigos de ética: usuario
 *               con `estado` en sus metadatos).
 */
export type Rol = 'admin' | 'enlace';

export type Permiso = 'captura:seas' | 'captura:codigos-etica' | 'documentos';

export interface UsuarioPlataforma {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  /** Entidad del enlace estatal (id del catálogo de entidades). */
  entidadId?: string;
  permisos: Permiso[];
  /** Verdadero mientras la sesión sea de demostración (sin proveedor de identidad). */
  demo: boolean;
}

export type NivelAcceso = 'publico' | 'restringido';
