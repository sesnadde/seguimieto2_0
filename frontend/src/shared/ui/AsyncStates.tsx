import { Loader2, AlertTriangle } from 'lucide-react';
import { Button } from './Button';

/** Estado de carga. Ocupa el área de contenido (no la pantalla completa). */
export function Loading({ label = 'Cargando…', compact = false }: { label?: string; compact?: boolean }) {
  return (
    <div className={`flex items-center justify-center ${compact ? 'py-10' : 'min-h-[50vh]'}`} role="status">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Loader2 size={16} className="animate-spin text-vino-700" aria-hidden />
        {label}
      </div>
    </div>
  );
}

export function LoadError({
  message = 'No se pudieron cargar los datos.',
  onRetry,
  compact = false,
}: {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex items-center justify-center ${compact ? 'py-10' : 'min-h-[50vh]'}`} role="alert">
      <div className="text-center">
        <AlertTriangle size={28} className="mx-auto mb-3 text-ocre-600" aria-hidden />
        <p className="text-sm text-gray-700">{message}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    </div>
  );
}
