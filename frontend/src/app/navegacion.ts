import { BarChart3, ClipboardList, FolderOpen, PlaySquare, type LucideIcon } from 'lucide-react';
import type { NivelAcceso, Permiso } from '@/auth/types';

/**
 * Los cuatro apartados de la plataforma. El orden del menú prioriza el
 * contenido público (resultados y sesiones) sobre el restringido.
 */
export interface Apartado {
  id: 'resultados' | 'sesiones' | 'captura' | 'documentos';
  label: string;
  to: string;
  acceso: NivelAcceso;
  permiso?: Permiso;
  descripcion: string;
  icon: LucideIcon;
}

export const APARTADOS: Apartado[] = [
  {
    id: 'resultados',
    label: 'Resultados',
    to: '/resultados',
    acceso: 'publico',
    descripcion: 'Tableros públicos para consultar y explorar la información reportada por las entidades.',
    icon: BarChart3,
  },
  {
    id: 'sesiones',
    label: 'Sesiones',
    to: '/sesiones',
    acceso: 'publico',
    descripcion: 'Sesiones públicas del Sistema Nacional Anticorrupción transmitidas en YouTube.',
    icon: PlaySquare,
  },
  {
    id: 'captura',
    label: 'Captura',
    to: '/captura',
    acceso: 'restringido',
    descripcion: 'Herramientas para registrar, actualizar y enviar la información de cada instrumento.',
    icon: ClipboardList,
  },
  {
    id: 'documentos',
    label: 'Documentos',
    to: '/documentos',
    acceso: 'restringido',
    permiso: 'documentos',
    descripcion: 'Informes por ejercicio y documentos normativos de consulta, listos para descargar.',
    icon: FolderOpen,
  },
];
