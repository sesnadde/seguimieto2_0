import { FlaskConical } from 'lucide-react';
import { IS_MOCK } from '@/config/env';
import { Pill } from './Pill';

/**
 * Aviso de datos de prueba. Mientras la plataforma funcione sin backend, toda
 * vista que muestre o capture datos lo indica de forma visible, para que nadie
 * confunda una muestra con información oficial. Desaparece en modo `supabase`.
 */
export function SampleDataNotice({ children, className = '', variante = 'caja' }: { children?: React.ReactNode; className?: string; variante?: 'caja' | 'linea' }) {
  if (!IS_MOCK) return null;
  const texto = children ?? 'La información de esta vista es de muestra para el desarrollo de la plataforma y no constituye información oficial.';
  if (variante === 'linea') {
    // Sin marco ni fondo: rótulo e icono en ocre, para composiciones editoriales.
    return (
      <p className={`flex items-start gap-2 text-sm text-gray-700 ${className}`} role="note">
        <FlaskConical size={15} className="mt-0.5 shrink-0 text-ocre-700" aria-hidden />
        <span>
          <b className="font-bold text-ocre-800">Datos de prueba.</b> {texto}
        </span>
      </p>
    );
  }
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 ${className}`} role="note">
      <FlaskConical size={18} className="mt-0.5 shrink-0 text-ocre-700" aria-hidden />
      <div>
        <p className="font-bold text-ocre-800">Datos de prueba</p>
        <p className="mt-0.5 text-gray-700">
          {texto}
        </p>
      </div>
    </div>
  );
}

/** Rótulo de texto con icono, sin pastilla. Admite `className` para su posición. */
export function SampleDataLabel({ className = '' }: { className?: string }) {
  if (!IS_MOCK) return null;
  return (
    <Pill tone="sample" icon={<FlaskConical size={13} className="text-ocre-700" aria-hidden />} className={className}>
      Datos de prueba
    </Pill>
  );
}

/** Variante compacta para tarjetas y encabezados. */
export function SampleDataPill() {
  if (!IS_MOCK) return null;
  return (
    <Pill tone="sample" icon={<FlaskConical size={13} className="text-ocre-700" aria-hidden />}>
      Datos de prueba
    </Pill>
  );
}
