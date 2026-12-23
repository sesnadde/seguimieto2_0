import { Pill } from '@/shared/ui/Pill';
import type { ReportStatus, BloqueStatus } from '../../types';

// Estados con los tonos del sistema de diseño; siempre llevan texto, nunca solo color.
const STATUS_CONFIG: Record<ReportStatus, { label: string; tone: 'neutral' | 'warning' | 'good' }> = {
  sin_iniciar: { label: 'Sin iniciar', tone: 'neutral' },
  borrador: { label: 'Borrador', tone: 'warning' },
  enviado: { label: 'Enviado', tone: 'good' },
};

const BLOQUE_CONFIG: Record<BloqueStatus, { label: string; classes: string; dot: string }> = {
  completo: { label: 'Completo', classes: 'text-verde-700', dot: 'bg-verde-500' },
  incompleto: { label: 'Incompleto', classes: 'text-ocre-800', dot: 'bg-ocre-400' },
  no_iniciado: { label: 'Sin iniciar', classes: 'text-gray-500', dot: 'bg-gray-300' },
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  const cfg = STATUS_CONFIG[status];
  return <Pill tone={cfg.tone}>{cfg.label}</Pill>;
}

export function BloqueBadge({ status }: { status: BloqueStatus }) {
  const cfg = BLOQUE_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cfg.classes}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
