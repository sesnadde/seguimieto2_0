/**
 * Registro de instrumentos de seguimiento.
 *
 * Es la pieza que hace escalable la plataforma: el menú, la portada, los
 * concentradores de Resultados y Captura y los filtros de Documentos se
 * construyen a partir de esta lista. Incorporar un instrumento nuevo consiste
 * en (1) crear su módulo en `src/modules/<id>/`, (2) registrar sus rutas en
 * `app/routes.tsx` y (3) agregar aquí su ficha.
 */
export type InstrumentoId = 'seas' | 'codigos-etica';

export type Acento = 'vino' | 'verde';

export interface Instrumento {
  id: InstrumentoId;
  /** Nombre oficial completo. */
  nombre: string;
  /** Nombre para tarjetas y menús. */
  nombreCorto: string;
  sigla: string;
  resumen: string;
  periodicidad: string;
  /** Color de acento del instrumento dentro de la paleta institucional. */
  acento: Acento;
  rutas: {
    resultados: string;
    captura: string;
  };
  /** Qué registra la herramienta de captura y quién la usa. */
  captura: {
    descripcion: string;
    usuarios: string;
  };
  /** Repositorios de origen (trazabilidad de la integración). */
  origen: { captura: string; resultados: string };
}

export const INSTRUMENTOS: Instrumento[] = [
  {
    id: 'seas',
    nombre: 'Informe Trimestral sobre la situación de los Sistemas Estatales Anticorrupción',
    nombreCorto: 'Sistemas Estatales Anticorrupción',
    sigla: 'SEAS',
    resumen:
      'Grado de consolidación en la implementación de las políticas estatales anticorrupción, designaciones vigentes, interconexión a la Plataforma Digital Nacional y profesionalización.',
    periodicidad: 'Trimestral',
    acento: 'vino',
    rutas: { resultados: '/resultados/seas', captura: '/captura/seas' },
    captura: {
      descripcion:
        'Formulario por secciones para reportar designaciones, sesiones, presupuesto, plazas, profesionalización, cambios normativos y avances de la política estatal.',
      usuarios: 'Enlaces de las Secretarías Ejecutivas estatales y administración SESNA.',
    },
    origen: {
      captura: 'https://github.com/npuc1/tablero-seas',
      resultados: 'https://github.com/sesnadde/tablero-sesea',
    },
  },
  {
    id: 'codigos-etica',
    nombre: 'Seguimiento a la emisión de códigos de ética',
    nombreCorto: 'Códigos de ética',
    sigla: 'CE',
    resumen:
      'Entes públicos obligados a emitir un código de ética (art. 16 de la LGRA), códigos publicados y su apego a los Lineamientos emitidos por el SNA.',
    periodicidad: 'Por ejercicio',
    acento: 'verde',
    rutas: { resultados: '/resultados/codigos-etica', captura: '/captura/codigos-etica' },
    captura: {
      descripcion:
        'Verificación de los entes públicos obligados y registro de cada código de ética: enlace, fecha de publicación, apego a los Lineamientos e instituciones destinatarias.',
      usuarios: 'Enlaces de las Secretarías Ejecutivas estatales.',
    },
    origen: {
      captura: 'https://github.com/ArieBrito/reporte-codigos-etica',
      resultados: 'https://github.com/ArieBrito/reporte-codigos-etica/blob/main/templates/resultados.html',
    },
  },
];

export function instrumentoPorId(id: InstrumentoId): Instrumento {
  const i = INSTRUMENTOS.find((x) => x.id === id);
  if (!i) throw new Error(`Instrumento desconocido: ${id}`);
  return i;
}

/** Clases de acento por instrumento (texto, fondo suave, borde, relleno). */
export const ACENTOS: Record<Acento, { texto: string; suave: string; borde: string; solido: string; anillo: string }> = {
  vino: { texto: 'text-vino-800', suave: 'bg-vino-50', borde: 'border-vino-200', solido: 'bg-vino-700', anillo: 'ring-vino-700' },
  verde: { texto: 'text-verde-700', suave: 'bg-verde-50', borde: 'border-verde-200', solido: 'bg-verde-700', anillo: 'ring-verde-700' },
};
