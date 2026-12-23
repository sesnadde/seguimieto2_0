/**
 * Error esperado cuando un documento no puede entregarse (no existe para el
 * periodo o, en modo de prueba, porque vive en el almacenamiento del backend).
 * Las vistas lo muestran como aviso informativo, no como falla.
 */
export class DocumentoNoDisponible extends Error {}
