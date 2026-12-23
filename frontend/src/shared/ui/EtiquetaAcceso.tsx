import { Globe2, Lock } from 'lucide-react';
import { Pill } from './Pill';

/** Nivel de acceso como rótulo de texto: globo para lo público, candado para lo que requiere sesión. */
export function EtiquetaAcceso({ restringido = false, children }: { restringido?: boolean; children?: string }) {
  return (
    <Pill tone="neutral" icon={restringido ? <Lock size={13} className="text-gray-500" aria-hidden /> : <Globe2 size={13} className="text-gray-500" aria-hidden />}>
      {children ?? (restringido ? 'Requiere sesión' : 'Acceso público')}
    </Pill>
  );
}
