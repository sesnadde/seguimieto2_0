import type { ReactNode } from 'react';

export type PillTone = 'neutral' | 'brand' | 'good' | 'warning' | 'critical' | 'info' | 'sample';

/**
 * Tonos del rótulo: color del texto y del indicador. Los tonos de categoría
 * (`neutral`, `info`) no llevan indicador; los de estado, sí.
 */
const TONES: Record<PillTone, { texto: string; indicador: string | null }> = {
  neutral: { texto: 'text-gray-700', indicador: null },
  info: { texto: 'text-gray-700', indicador: null },
  brand: { texto: 'text-vino-800', indicador: 'bg-vino-700' },
  good: { texto: 'text-verde-800', indicador: 'bg-verde-700' },
  warning: { texto: 'text-ocre-800', indicador: 'bg-ocre-600' },
  critical: { texto: 'text-red-800', indicador: 'bg-red-700' },
  sample: { texto: 'text-ocre-800', indicador: 'bg-ocre-600' },
};

/**
 * Rótulo breve de estado o categoría. No es una pastilla: es texto con un
 * indicador cuadrado (o el icono que se le pase), sin fondo ni contorno. El
 * estado nunca depende solo del color: siempre lleva texto.
 */
export function Pill({ tone = 'neutral', icon, children, className = '' }: { tone?: PillTone; icon?: ReactNode; children: ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${t.texto} ${className}`}>
      {icon ?? (t.indicador ? <span className={`h-2 w-2 shrink-0 rounded-[2px] ${t.indicador}`} aria-hidden /> : null)}
      {children}
    </span>
  );
}
