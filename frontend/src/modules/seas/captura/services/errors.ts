// Se lanza cuando la fila en la BD es más nueva que la versión que el cliente
// creía editar (otra sesión/pestaña la modificó). Las vistas la traducen al
// aviso "reporte modificado en otra sesión, recargue".
// (Extraída de services/reports.ts para compartirla entre la implementación
// Supabase y la de prueba.)
export class ReportConflictError extends Error {
  constructor() {
    super('El reporte fue modificado en otra sesión.');
    this.name = 'ReportConflictError';
  }
}
