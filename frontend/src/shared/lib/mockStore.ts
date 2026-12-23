import { MOCK_STORAGE_PREFIX } from '@/config/env';

/**
 * Almacén del modo de prueba: un valor por llave, persistido en localStorage
 * para que lo capturado sobreviva a recargas. Sustituye a la base de datos
 * mientras no exista el backend; los servicios de cada módulo son los únicos
 * que lo usan, de modo que cambiar a Supabase no toca las vistas.
 */
export function leerMock<T>(llave: string, inicial: () => T): T {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_PREFIX + llave);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* almacenamiento corrupto o no disponible: se reinicia */
  }
  const valor = inicial();
  escribirMock(llave, valor);
  return valor;
}

export function escribirMock<T>(llave: string, valor: T): void {
  try {
    localStorage.setItem(MOCK_STORAGE_PREFIX + llave, JSON.stringify(valor));
  } catch {
    /* cuota excedida o modo privado: se mantiene solo en memoria */
  }
  for (const fn of oyentes) fn(llave);
}

/** Borra todos los datos de prueba (botón "Restablecer datos de prueba"). */
export function reiniciarMocks(): void {
  for (const k of Object.keys(localStorage)) {
    if (k.startsWith(MOCK_STORAGE_PREFIX)) localStorage.removeItem(k);
  }
  for (const fn of oyentes) fn('*');
}

/** Simula la latencia de red para que los estados de carga sean visibles y realistas. */
export function latencia<T>(valor: T, ms = 180): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms));
}

// Suscripción a cambios: reemplaza al canal "realtime" de Supabase en modo prueba.
type Oyente = (llave: string) => void;
const oyentes = new Set<Oyente>();
export function suscribirMock(fn: Oyente): () => void {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

/** Generador pseudoaleatorio determinista (mulberry32) para datos de prueba reproducibles. */
export function prng(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
