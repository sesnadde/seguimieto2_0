import { useQuery } from '@tanstack/react-query';
import { IS_MOCK } from '@/config/env';
import { latencia } from '@/shared/lib/mockStore';

/**
 * Sesiones públicas del Sistema Nacional Anticorrupción transmitidas en YouTube.
 *
 * DATOS DE PRUEBA: el catálogo siguiente ilustra la estructura (órgano, tipo,
 * número, fecha) y NO contiene identificadores de video reales. Mientras
 * `videoId` sea nulo, la vista ofrece una búsqueda en YouTube en lugar de un
 * enlace directo. En la etapa de backend el catálogo se administrará desde una
 * tabla (o la API de YouTube del canal institucional) con la misma forma.
 */

export type Organo = 'Comité Coordinador' | 'Comité Rector del Sistema Nacional de Fiscalización';
export type TipoSesion = 'Ordinaria' | 'Extraordinaria';

export interface Sesion {
  id: string;
  organo: Organo;
  tipo: TipoSesion;
  numero: number;
  anio: number;
  /** Fecha ISO (AAAA-MM-DD). */
  fecha: string;
  titulo: string;
  descripcion: string;
  /** Identificador del video en YouTube (nulo en datos de prueba). */
  videoId: string | null;
  muestra: boolean;
}

const ORDINALES = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta'];

function sesion(organo: Organo, tipo: TipoSesion, numero: number, fecha: string, descripcion: string): Sesion {
  const anio = Number(fecha.slice(0, 4));
  return {
    id: `${organo === 'Comité Coordinador' ? 'cc' : 'snf'}-${anio}-${tipo === 'Ordinaria' ? 'o' : 'e'}${numero}`,
    organo,
    tipo,
    numero,
    anio,
    fecha,
    titulo: `${ORDINALES[numero - 1]} Sesión ${tipo} ${anio} del ${organo}`,
    descripcion,
    videoId: null,
    muestra: true,
  };
}

const CC: Organo = 'Comité Coordinador';
const SNF: Organo = 'Comité Rector del Sistema Nacional de Fiscalización';

const SESIONES_MUESTRA: Sesion[] = [
  sesion(CC, 'Ordinaria', 4, '2026-12-10', 'Presentación del informe trimestral de los Sistemas Estatales Anticorrupción y programa de trabajo del siguiente ejercicio.'),
  sesion(CC, 'Ordinaria', 3, '2026-09-24', 'Seguimiento a la implementación de la Política Nacional Anticorrupción y a la Plataforma Digital Nacional.'),
  sesion(SNF, 'Ordinaria', 2, '2026-08-20', 'Avances del programa anual de trabajo del Sistema Nacional de Fiscalización.'),
  sesion(CC, 'Extraordinaria', 1, '2026-07-16', 'Aprobación de acuerdos del Comité Coordinador.'),
  sesion(CC, 'Ordinaria', 2, '2026-06-18', 'Resultados del seguimiento a la emisión de códigos de ética y recomendaciones no vinculantes.'),
  sesion(CC, 'Ordinaria', 1, '2026-03-26', 'Informe anual y programa de trabajo del Comité Coordinador.'),
  sesion(SNF, 'Ordinaria', 1, '2026-02-19', 'Instalación de los trabajos del ejercicio y normas profesionales de fiscalización.'),
  sesion(CC, 'Ordinaria', 4, '2025-12-11', 'Cierre del ejercicio y presentación de resultados de los instrumentos de seguimiento.'),
  sesion(CC, 'Ordinaria', 3, '2025-09-25', 'Seguimiento a las políticas estatales anticorrupción.'),
  sesion(SNF, 'Ordinaria', 2, '2025-08-21', 'Coordinación entre órganos de fiscalización federal y locales.'),
  sesion(CC, 'Ordinaria', 2, '2025-06-19', 'Avances de la Plataforma Digital Nacional.'),
  sesion(CC, 'Ordinaria', 1, '2025-03-27', 'Informe anual del Comité Coordinador.'),
];

async function obtenerSesiones(): Promise<Sesion[]> {
  if (IS_MOCK) return latencia([...SESIONES_MUESTRA].sort((a, b) => b.fecha.localeCompare(a.fecha)), 150);
  const r = await fetch('/api/sesiones');
  if (!r.ok) throw new Error('No se pudo consultar el catálogo de sesiones.');
  return r.json();
}

export function useSesiones() {
  return useQuery({ queryKey: ['sesiones'], queryFn: obtenerSesiones, staleTime: 10 * 60_000 });
}

/** Enlace de la sesión: video directo si se conoce; si no, búsqueda en YouTube. */
export function enlaceSesion(s: Sesion): { url: string; directo: boolean } {
  if (s.videoId) return { url: `https://www.youtube.com/watch?v=${encodeURIComponent(s.videoId)}`, directo: true };
  const q = `${s.titulo} Sistema Nacional Anticorrupción`;
  return { url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, directo: false };
}
