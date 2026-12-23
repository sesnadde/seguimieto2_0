import { CODIGOS_API_URL, IS_MOCK, SESEA_API_URL } from '@/config/env';
import type { InstrumentoId } from '@/app/instrumentos';
import { DocumentoNoDisponible } from '@/shared/lib/errores';
import { latencia } from '@/shared/lib/mockStore';
import { textoTrimestre } from '@/shared/lib/format';
import { nombreDocumento } from '@/modules/seas/resultados/lib/constants';
import { INFORME_CODIGOS } from '@/modules/codigos-etica/service';

/**
 * Catálogo del repositorio de documentos.
 *
 * Reúne en un solo lugar los documentos que antes vivían en cada aplicativo:
 *  - Informes trimestrales SEAS (bucket «Archivos» del tablero SESEA).
 *  - Informe de seguimiento de códigos de ética (bucket «informe»).
 *  - Documentos de consulta del aplicativo de códigos (bucket «repositorio»).
 *
 * Cada documento declara su origen; el servicio resuelve la descarga contra
 * el backend correspondiente. Agregar un documento es agregar una ficha.
 */

export type Categoria = 'informe' | 'consulta';
export type TipoDoc = 'Informe' | 'Compendio' | 'Ley' | 'Lineamientos' | 'Guía' | 'Criterios';

export type Origen =
  | { tipo: 'sesea'; documento: 'informe' | 'fichas'; anio: number; trimestre: number }
  | { tipo: 'codigos-informe' }
  | { tipo: 'repositorio'; slug: string };

export interface Documento {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  tipo: TipoDoc;
  instrumento?: InstrumentoId;
  /** Ejercicio (año) al que corresponde. */
  ejercicio?: number;
  /** Periodo legible, p. ej. «3.er trimestre de 2026». */
  periodo?: string;
  formato: 'PDF';
  bucket: string;
  archivo: string;
  nombreDescarga: string;
  origen: Origen;
  /** Fuente pública oficial, cuando existe (se abre directamente). */
  urlPublica?: string;
  fuentePublica?: string;
}

/** Informes trimestrales SEAS de los periodos con datos en el tablero. */
export function informesSeas(periodos: { anio: number; trimestre: number }[]): Documento[] {
  return periodos.flatMap(({ anio, trimestre }) => {
    const periodo = `${textoTrimestre(trimestre)} de ${anio}`;
    return [
      {
        id: `seas-informe-${anio}-${trimestre}`,
        titulo: `Informe trimestral sobre la situación de los SEA · ${periodo}`,
        descripcion: 'Hallazgos del trimestre sobre la consolidación de los Sistemas Estatales Anticorrupción.',
        categoria: 'informe' as const,
        tipo: 'Informe' as const,
        instrumento: 'seas' as const,
        ejercicio: anio,
        periodo,
        formato: 'PDF' as const,
        bucket: 'Archivos',
        archivo: nombreDocumento('informe', anio, trimestre),
        nombreDescarga: nombreDocumento('informe', anio, trimestre),
        origen: { tipo: 'sesea' as const, documento: 'informe' as const, anio, trimestre },
      },
      {
        id: `seas-fichas-${anio}-${trimestre}`,
        titulo: `Compendio de fichas estatales · ${periodo}`,
        descripcion: 'Ficha de cada entidad federativa con los indicadores del trimestre.',
        categoria: 'informe' as const,
        tipo: 'Compendio' as const,
        instrumento: 'seas' as const,
        ejercicio: anio,
        periodo,
        formato: 'PDF' as const,
        bucket: 'Archivos',
        archivo: nombreDocumento('fichas', anio, trimestre),
        nombreDescarga: nombreDocumento('fichas', anio, trimestre),
        origen: { tipo: 'sesea' as const, documento: 'fichas' as const, anio, trimestre },
      },
    ];
  });
}

export const DOCUMENTOS_FIJOS: Documento[] = [
  {
    id: 'codigos-informe-2026',
    titulo: INFORME_CODIGOS.titulo,
    descripcion: `${INFORME_CODIGOS.descripcion}: emisión de códigos de ética por los entes públicos obligados y su apego a los Lineamientos del SNA.`,
    categoria: 'informe',
    tipo: 'Informe',
    instrumento: 'codigos-etica',
    ejercicio: INFORME_CODIGOS.ejercicio,
    periodo: `Ejercicio ${INFORME_CODIGOS.ejercicio}`,
    formato: 'PDF',
    bucket: INFORME_CODIGOS.bucket,
    archivo: INFORME_CODIGOS.archivo,
    nombreDescarga: INFORME_CODIGOS.nombreDescarga,
    origen: { tipo: 'codigos-informe' },
  },
  {
    id: 'lgra',
    titulo: 'Ley General de Responsabilidades Administrativas',
    descripcion: 'Establece, en su artículo 16, la obligación de los entes públicos de emitir un código de ética conforme a los lineamientos que emita el SNA.',
    categoria: 'consulta',
    tipo: 'Ley',
    formato: 'PDF',
    bucket: 'repositorio',
    archivo: 'LGRA.pdf',
    nombreDescarga: 'Ley_General_Responsabilidades_Administrativas.pdf',
    origen: { tipo: 'repositorio', slug: 'lgra' },
    urlPublica: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGRA.pdf',
    fuentePublica: 'Cámara de Diputados · Leyes federales vigentes',
  },
  {
    id: 'lineamientos-codigo-etica',
    titulo: 'Acuerdo por el que se dan a conocer los Lineamientos para la emisión del Código de Ética',
    descripcion: 'Lineamientos a que se refiere el artículo 16 de la LGRA, publicados en el Diario Oficial de la Federación el 12 de octubre de 2018.',
    categoria: 'consulta',
    tipo: 'Lineamientos',
    instrumento: 'codigos-etica',
    formato: 'PDF',
    bucket: 'repositorio',
    archivo: 'Lineamientos.pdf',
    nombreDescarga: 'Lineamientos_Codigo_Etica.pdf',
    origen: { tipo: 'repositorio', slug: 'lineamientos-codigo-etica' },
  },
  {
    id: 'manual-usuario',
    titulo: 'Manual para personas usuarias',
    descripcion: 'Guía de uso de la herramienta de captura de códigos de ética.',
    categoria: 'consulta',
    tipo: 'Guía',
    instrumento: 'codigos-etica',
    formato: 'PDF',
    bucket: 'repositorio',
    archivo: 'usuario.pdf',
    nombreDescarga: 'Manual_para_personas_usuarias.pdf',
    origen: { tipo: 'repositorio', slug: 'manual-usuario' },
  },
  {
    id: 'consultas',
    titulo: 'Consultas',
    descripcion: 'Respuestas a consultas frecuentes sobre la emisión de códigos de ética.',
    categoria: 'consulta',
    tipo: 'Criterios',
    instrumento: 'codigos-etica',
    formato: 'PDF',
    bucket: 'repositorio',
    archivo: 'consultas.pdf',
    nombreDescarga: 'Consultas.pdf',
    origen: { tipo: 'repositorio', slug: 'consultas' },
  },
];

/** Devuelve la URL para consultar o descargar un documento. */
export async function enlaceDocumento(doc: Documento, modo: 'ver' | 'descargar'): Promise<string> {
  if (doc.urlPublica) return doc.urlPublica;
  if (IS_MOCK) {
    await latencia(null, 220);
    throw new DocumentoNoDisponible(`Modo de prueba: «${doc.archivo}» se entregará desde el almacenamiento institucional (bucket «${doc.bucket}») al conectar el backend.`);
  }
  switch (doc.origen.tipo) {
    case 'sesea': {
      const p = new URLSearchParams({ tipo: doc.origen.documento, anio: String(doc.origen.anio), trimestre: String(doc.origen.trimestre) });
      const r = await fetch(`${SESEA_API_URL}/api/descargar?${p}`);
      if (r.status === 404) throw new DocumentoNoDisponible('No hay documento disponible para este periodo.');
      if (!r.ok) throw new Error('No se pudo preparar la descarga, intente de nuevo.');
      return ((await r.json()) as { url: string }).url;
    }
    case 'codigos-informe':
      return `${CODIGOS_API_URL}/informe/${modo}`;
    case 'repositorio':
      return `${CODIGOS_API_URL}/documentos/descargar/${doc.origen.slug}`;
  }
}
