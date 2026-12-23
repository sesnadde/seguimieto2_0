/** Normalización de texto compartida (búsquedas y llaves únicas). */

/** Minúsculas sin acentos ni espacios repetidos: para buscar y comparar. */
export function normalizarBusqueda(texto: string | null | undefined): string {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Limpieza de nombres antes de guardarlos. Espeja `limpiar()` del backend de
 * Códigos de ética (app.py) para que la llave única (estado, nombre) coincida
 * byte a byte: NFC, sin invisibles, espacios raros → espacio, sin comillas
 * dobles y espacios colapsados.
 */
export function limpiarNombre(texto: string | null | undefined): string {
  if (texto == null) return '';
  return String(texto)
    .normalize('NFC')
    .replace(/[\ufeff\u200b-\u200d\u2060\r]/g, '')
    .replace(/[\u00a0\u2009\u202f\t]/g, ' ')
    .replace(/"/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Llave derivada de un nombre, igual a `normalizar_texto()` del backend. */
export function claveNombre(texto: string): string {
  return limpiarNombre(texto)
    .normalize('NFKD')
    // eslint-disable-next-line no-control-regex -- rango ASCII completo, igual que el backend
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\s+/g, '_')
    .toLowerCase();
}

/** Solo permite enlaces http(s); cualquier otra cosa se descarta. */
export function urlSegura(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}
