interface ProgressBarProps {
  value: number;
  showLabel?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  /** Texto accesible de la barra. */
  label?: string;
}

/**
 * Avance de captura (0–100). El color comunica estado: bajo (vino), medio
 * (ocre) y alto (verde); el porcentaje siempre se muestra en texto.
 */
function colorForValue(v: number) {
  if (v >= 75) return 'bg-verde-500';
  if (v >= 40) return 'bg-ocre-400';
  return 'bg-vino-400';
}

export function ProgressBar({ value, showLabel = true, size = 'md', className = '', label = 'Avance' }: ProgressBarProps) {
  const clamp = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamp}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`flex-1 overflow-hidden rounded-full bg-gray-100 ${size === 'sm' ? 'h-1.5' : 'h-2'}`}
      >
        <div className={`h-full rounded-full transition-all duration-300 ${colorForValue(clamp)}`} style={{ width: `${clamp}%` }} />
      </div>
      {showLabel && <span className="num w-9 text-right text-xs text-gray-600">{clamp}%</span>}
    </div>
  );
}
