/** Paginación en cliente para listados y tablas. */
export const OPCIONES_POR_PAGINA = [10, 20, 50, 0] as const; // 0 = todos

export function paginar<T>(items: T[], pagina: number, porPagina: number): { visibles: T[]; totalPaginas: number; pagina: number } {
  if (porPagina <= 0) return { visibles: items, totalPaginas: 1, pagina: 1 };
  const totalPaginas = Math.max(1, Math.ceil(items.length / porPagina));
  const p = Math.min(Math.max(1, pagina), totalPaginas);
  return { visibles: items.slice((p - 1) * porPagina, p * porPagina), totalPaginas, pagina: p };
}
