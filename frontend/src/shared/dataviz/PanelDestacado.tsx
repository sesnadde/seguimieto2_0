import type { ReactNode } from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ACENTOS, type Instrumento } from '@/app/instrumentos';
import { SampleDataPill } from '@/shared/ui/SampleDataNotice';

export interface CifraDestacada {
  valor: ReactNode;
  etiqueta: string;
  detalle?: ReactNode;
}

/**
 * Panel destacado de un tablero de resultados (portada y concentrador): una
 * cifra principal, dos de apoyo y una vista reducida de la gráfica principal.
 * Toda la superficie lleva al tablero completo.
 *
 * Sin antetítulo ni franja de color: el título nombra el instrumento y el
 * periodo va en una línea de metadatos debajo. Variantes:
 * - `tarjeta` (concentrador): tipografía de la plataforma.
 * - `editorial` (portada): serif de exhibición y cifras separadas con filetes.
 *   No rotula los datos de prueba: quien lo use pone `SampleDataNotice` encima.
 */
function Periodo({ periodo }: { periodo: ReactNode }) {
  return (
    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-700">
      <CalendarDays size={14} className="text-gray-500" aria-hidden />
      {periodo}
    </p>
  );
}

export function PanelDestacado({
  instrumento,
  periodo,
  principal,
  cifras,
  visual,
  pie,
  cargando,
  variante = 'tarjeta',
}: {
  instrumento: Instrumento;
  periodo?: ReactNode;
  principal?: CifraDestacada;
  cifras: CifraDestacada[];
  visual?: ReactNode;
  pie?: ReactNode;
  cargando?: boolean;
  variante?: 'tarjeta' | 'editorial';
}) {
  const acento = ACENTOS[instrumento.acento];
  if (variante === 'editorial') {
    return (
      <article className="group relative flex flex-col rounded-[6px] border border-gray-300/80 bg-white p-6 transition-shadow hover:shadow-raised sm:p-7">
        <header>
          <h3 className="font-display text-[2.1rem] font-normal leading-[1.05] text-tinta">
            <Link to={instrumento.rutas.resultados} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
              {instrumento.nombreCorto}
            </Link>
          </h3>
          {periodo && <Periodo periodo={periodo} />}
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-gray-600">{instrumento.resumen}</p>
        </header>

        {cargando ? (
          <div className="mt-6 grid flex-1 animate-pulse gap-6 sm:grid-cols-[1fr_1.1fr]" aria-hidden>
            <div className="h-40 bg-gray-200/50" />
            <div className="h-40 bg-gray-200/50" />
          </div>
        ) : (
          <div className="mt-6 grid flex-1 items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div>
              {principal && (
                <div>
                  <p className="num font-display text-6xl leading-none text-tinta">{principal.valor}</p>
                  <p className="mt-2 text-sm font-semibold text-gray-800">{principal.etiqueta}</p>
                  {principal.detalle && <p className="text-xs text-gray-600">{principal.detalle}</p>}
                </div>
              )}
              <dl className="mt-5 divide-y divide-gray-300/70 border-y border-gray-300/70">
                {cifras.map((c) => (
                  <div key={c.etiqueta} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-sm text-gray-700">{c.etiqueta}</dt>
                    <dd className="shrink-0 text-right">
                      <span className="num font-display text-2xl leading-none text-tinta">{c.valor}</span>
                      {c.detalle && <span className="ml-1.5 font-mono text-[11px] text-gray-500">{c.detalle}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {visual && <div className="min-w-0">{visual}</div>}
          </div>
        )}

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
          <p className="text-xs text-gray-500">{pie}</p>
          <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] ${acento.texto}`}>
            Explorar el tablero <ArrowRight size={13} aria-hidden />
          </span>
        </footer>
      </article>
    );
  }
  return (
    <article className="card card-interactive relative flex flex-col overflow-hidden">
      <div className="flex flex-1 flex-col gap-5 p-6">
        <header className="min-w-0">
          <h3 className="text-xl font-extrabold leading-snug text-gray-900">
            <Link to={instrumento.rutas.resultados} className="after:absolute after:inset-0 focus-visible:outline-none">
              {instrumento.nombreCorto}
            </Link>
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            {periodo && <Periodo periodo={periodo} />}
            <SampleDataPill />
          </div>
          <p className="mt-2 text-sm text-gray-600">{instrumento.resumen}</p>
        </header>

        {cargando ? (
          <div className="grid flex-1 animate-pulse gap-4 sm:grid-cols-[1fr_1.1fr]" aria-hidden>
            <div className="h-40 rounded-lg bg-gray-100" />
            <div className="h-40 rounded-lg bg-gray-100" />
          </div>
        ) : (
          <div className="grid flex-1 items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="flex flex-col gap-4">
              {principal && (
                <div>
                  <p className="num text-4xl font-extrabold tracking-tight text-gray-900">{principal.valor}</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{principal.etiqueta}</p>
                  {principal.detalle && <p className="text-xs text-gray-600">{principal.detalle}</p>}
                </div>
              )}
              <dl className="grid grid-cols-2 gap-3">
                {cifras.map((c) => (
                  <div key={c.etiqueta} className="rounded-lg bg-gray-50 px-3 py-2.5">
                    <dt className="text-xs text-gray-600">{c.etiqueta}</dt>
                    <dd className="num mt-0.5 text-lg font-extrabold text-gray-900">{c.valor}</dd>
                    {c.detalle && <dd className="text-[11px] text-gray-500">{c.detalle}</dd>}
                  </div>
                ))}
              </dl>
            </div>
            {visual && <div className="min-w-0">{visual}</div>}
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="text-xs text-gray-500">{pie}</div>
          <span className={`inline-flex items-center gap-1 text-sm font-bold ${acento.texto}`}>
            Explorar el tablero <ArrowRight size={15} aria-hidden />
          </span>
        </footer>
      </div>
    </article>
  );
}
