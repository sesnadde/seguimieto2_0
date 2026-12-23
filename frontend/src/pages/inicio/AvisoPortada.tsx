import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IS_MOCK } from '@/config/env';
import { resumenSeas, useFilasSesea } from '@/modules/seas/resultados/datos';
import { textoTrimestre } from '@/shared/lib/format';

/** Franja de aviso sobre la cabecera de la portada: el periodo más reciente publicado. */
export default function AvisoPortada() {
  const { data } = useFilasSesea();
  const r = data ? resumenSeas(data) : null;
  const periodo = r ? `${textoTrimestre(r.periodo.trimestre)} de ${r.periodo.anio}` : null;
  return (
    <div className="bg-tinta text-white">
      <p className="portal-container flex min-h-[2.25rem] flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5 text-center text-[13px]">
        <span>
          {periodo ? (
            <>
              <span className="hidden sm:inline">Ya puede consultar los resultados del </span>
              <span className="sm:hidden">Resultados del </span>
              {periodo} sobre los Sistemas Estatales Anticorrupción
            </>
          ) : (
            'Instrumentos de seguimiento del Sistema Nacional Anticorrupción'
          )}
          {IS_MOCK && <span className="ml-2 font-mono text-[11px] uppercase tracking-wider text-ocre-200">· datos de prueba</span>}
        </span>
        <Link to="/resultados/seas" className="inline-flex items-center gap-1 font-bold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          Ver tablero <ArrowUpRight size={14} aria-hidden />
        </Link>
      </p>
    </div>
  );
}
