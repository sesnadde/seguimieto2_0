import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

/* Piezas tipográficas de la portada editorial: titulares con serif y cursiva
   de énfasis y llamadas a la acción rectas. Sin antetítulos: el titular basta. */

/** Titular de sección: serif de exhibición; use <em> para la palabra de énfasis. */
export function TitularEditorial({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 id={id} className="scroll-mt-28 font-display text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.015em] text-gray-900 sm:text-[2.75rem] [&_em]:italic">
        {children}
      </h2>
    </div>
  );
}

const CTA = {
  solido: 'bg-tinta text-white hover:bg-gray-800 border border-tinta',
  contorno: 'border border-tinta/70 bg-white/40 text-tinta backdrop-blur-sm hover:bg-white/80',
  claro: 'border border-white/70 text-white hover:bg-white/10',
  /** Para fondos de imagen o degradado: velo blanco casi opaco que conserva el contraste del texto. */
  velo: 'border border-white/90 bg-white/85 text-tinta backdrop-blur-sm hover:bg-white',
};

/** Llamada a la acción de la portada: rótulo monoespaciado, esquinas rectas. */
export function CtaEditorial({ variante = 'solido', icono, children, className = '', ...props }: LinkProps & { variante?: keyof typeof CTA; icono?: ReactNode }) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-[3px] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vino-700 ${CTA[variante]} ${className}`}
    >
      {icono}
      {children}
    </Link>
  );
}

const DIGITOS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Cifra con rodillos: cada dígito gira hasta su valor cuando `activo` pasa a
 * verdadero. El valor completo se anuncia como texto para lectores de pantalla.
 */
export function Odometro({ valor, activo, sufijo = '', className = '' }: { valor: number | null; activo: boolean; sufijo?: string; className?: string }) {
  const texto = valor === null ? 's/d' : `${valor.toLocaleString('es-MX')}${sufijo}`;
  return (
    <span className={`num inline-flex items-baseline ${className}`}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden className="inline-flex">
        {texto.split('').map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]">
              {/* El dígito final, invisible, da al rodillo el ancho natural de la fuente. */}
              <span className="invisible">{ch}</span>
              <span
                className="absolute -inset-x-1 top-0 flex flex-col text-center transition-transform duration-[1500ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
                style={{ transform: `translateY(-${(activo ? Number(ch) : 0) * 1.15}em)`, transitionDelay: `${i * 70}ms` }}
              >
                {DIGITOS.map((d) => (
                  <span key={d} className="block h-[1.15em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}
