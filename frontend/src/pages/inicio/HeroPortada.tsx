import { ArrowRight } from 'lucide-react';
import { CtaEditorial } from './Editorial';

/**
 * Cabecera de la portada: titular editorial sobre la zona clara del haz de luz;
 * la parte inferior desciende a vino oscuro y queda libre de texto.
 */
export function HeroPortada() {
  return (
    <section aria-labelledby="titulo-portada" className="portada-hero overflow-hidden">
      <div className="portal-container pb-32 pt-16 sm:pb-64 sm:pt-28 lg:pb-72">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
            <h1 id="titulo-portada" className="font-display text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] text-tinta sm:text-[3.6rem]">
              <span className="-mx-2 bg-white/55 px-2 [box-decoration-break:clone]">Acuerdos del</span>{' '}
              <em className="italic">Sistema Nacional Anticorrupción</em>
            </h1>
            <p className="max-w-sm text-[15px] leading-relaxed text-gray-800 lg:pb-2">
              <b className="font-bold text-tinta">Instrumentos de seguimiento del SNA</b> en un solo lugar, con los resultados de las{' '}
              <b className="font-bold text-tinta">32 entidades federativas</b> para consultar y descargar.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-4 sm:mt-12">
            <CtaEditorial to="/resultados">Explorar resultados</CtaEditorial>
            <CtaEditorial to="/sesiones" variante="velo" icono={<ArrowRight size={14} aria-hidden />}>
              Ver sesiones públicas
            </CtaEditorial>
          </div>
        </div>
      </div>
    </section>
  );
}
