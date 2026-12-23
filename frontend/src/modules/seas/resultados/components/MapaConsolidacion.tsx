import { ArrowLeft } from 'lucide-react';
import { ENTIDADES_ORDENADAS, type Entidad } from '@/shared/data/entidades';
import { CajaProporcional } from '@/shared/dataviz/Ajuste';
import { ChartCard, DataTable } from '@/shared/dataviz/ChartCard';
import { MapLegend, MexicoMap } from '@/shared/dataviz/MexicoMap';
import { degradadoRampa, ESCALA_SESEA, indiceClase } from '@/shared/dataviz/palette';
import { TooltipValor } from '@/shared/dataviz/Tooltip';
import { formatoNumero, formatoPorcentaje, textoTrimestre } from '@/shared/lib/format';
import { NIVELES_CONSOLIDACION } from '../lib/constants';
import type { Indicadores } from '../lib/types';

function nivelDeGrado(valor: number | null): string | null {
  return valor === null ? null : NIVELES_CONSOLIDACION[indiceClase(valor, ESCALA_SESEA)]?.nivel ?? null;
}

/** Degradado de las barras de componentes: la misma rampa del mapa. */
const DEGRADADO = degradadoRampa(ESCALA_SESEA.continua!.paradas);

/**
 * Grado de consolidación: cifra principal, aporte de cada componente y mapa
 * de las 32 entidades (clic o Enter sobre un estado para filtrar el tablero),
 * con la composición y la rampa de color del tablero SESEA original.
 */
export function MapaConsolidacion({
  ind,
  grados,
  entidadId,
  entidadNombre,
  esNacional,
  anio,
  trimestre,
  onSeleccionar,
  onVolver,
  className,
}: {
  ind: Indicadores;
  grados: Record<string, number | null>;
  entidadId: string | null;
  entidadNombre: string;
  esNacional: boolean;
  anio: number;
  trimestre: number;
  onSeleccionar: (id: string) => void;
  onVolver: () => void;
  className?: string;
}) {
  const filasTabla = ENTIDADES_ORDENADAS.map((e) => ({ entidad: e, grado: grados[e.id] ?? null }));

  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Grado de consolidación"
      subtitle={esNacional ? `Promedio de ${ind.entidades} entidades con información. Haga clic en un estado para filtrar.` : 'Haga clic en el mapa para cambiar de entidad.'}
      metodo={
        <>
          Cada componente (Implementación, Indicadores, y Seguimiento y evaluación) se integra por varios reactivos con un peso asignado. Cuando un reactivo se cumple
          («Sí») aporta su peso en puntos; si no, aporta cero. Los tres componentes suman hasta 100 puntos, por lo que su suma es directamente el porcentaje de
          consolidación. Junto a cada componente se indica lo que aporta y su máximo posible. El color del mapa es continuo: va de crema (0 %) a vino oscuro (100 %).
        </>
      }
      tabla={
        <DataTable
          caption="Grado de consolidación por entidad"
          filas={filasTabla}
          columnas={[
            { key: 'e', label: 'Entidad', render: (f: { entidad: Entidad; grado: number | null }) => f.entidad.nombre },
            { key: 'g', label: 'Grado (%)', num: true, render: (f) => (f.grado === null ? 'Sin información' : formatoNumero(f.grado, 1)) },
            { key: 'n', label: 'Nivel', render: (f) => nivelDeGrado(f.grado) ?? '—' },
          ]}
        />
      }
    >
      <div className="flex flex-col gap-3 tablero:min-h-0 tablero:flex-1 tablero:gap-2">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <div>
            <p className="text-[13px] font-bold leading-tight text-gray-900">{entidadNombre}</p>
            <p className="num font-bold leading-none text-vino-700">
              <span className="text-[2.6rem] tablero-bajo:text-[2.1rem]">{formatoNumero(ind.gradoTotal, 1)}</span>
              {ind.gradoTotal !== null && <span className="ml-0.5 text-[13px] font-semibold text-gray-500">%</span>}
            </p>
          </div>
          <ul className="flex min-w-[15rem] flex-1 flex-col gap-1">
            {ind.componentes.map((c) => {
              const pct = c.puntos === null || !c.maximo ? 0 : Math.max(0, Math.min(100, (c.puntos / c.maximo) * 100));
              return (
                <li
                  key={c.nombre}
                  className="grid grid-cols-[7.5rem_minmax(0,1fr)_6.25rem] items-center gap-2 text-[11px] leading-tight text-gray-900"
                  title={`Aporta hasta ${c.maximo} puntos al grado de consolidación`}
                >
                  <span>{c.nombre}</span>
                  <span
                    className="h-[7px] overflow-hidden rounded-md bg-[#ece7e9]"
                    role="img"
                    aria-label={`${c.nombre}: ${formatoNumero(c.puntos, 1)} de ${c.maximo} puntos`}
                  >
                    {/* El degradado abarca la pista completa: el relleno muestra el tramo que alcanza. */}
                    <span className="block h-full rounded-md" style={{ width: `${pct}%`, backgroundImage: DEGRADADO, backgroundSize: `${pct > 0 ? 10000 / pct : 100}% 100%` }} />
                  </span>
                  <span className="num grid grid-cols-[1fr_3.6em] gap-x-1 whitespace-nowrap">
                    <b className="text-right font-bold text-vino-900">{c.puntos === null ? 's/d' : `${formatoNumero(c.puntos, 1)}%`}</b>
                    <span className="text-gray-500">/ {formatoNumero(c.maximo, c.maximo % 1 ? 1 : 0)}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {!esNacional && (
          <button
            type="button"
            onClick={onVolver}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-0.5 text-sm font-semibold text-vino-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vino-700"
          >
            <ArrowLeft size={15} aria-hidden /> Regresar a la vista nacional
          </button>
        )}

        {!ind.hayInformacion && (
          <p className="rounded-lg bg-gray-50 p-2 text-xs text-gray-700">
            {entidadNombre} no cuenta con información disponible para el {textoTrimestre(trimestre).toLowerCase()} de {anio}.
          </p>
        )}

        <CajaProporcional>
          <MexicoMap
            titulo="Mapa del grado de consolidación por entidad federativa"
            valores={grados}
            escala={ESCALA_SESEA}
            seleccion={entidadId}
            onSelect={onSeleccionar}
            describirValor={(v) => (v === null ? 'sin información' : `${formatoPorcentaje(v)} de consolidación`)}
            tooltip={(e, v) => (
              <>
                <p className="mb-1 font-bold text-gray-900">{e.nombre}</p>
                {v === null ? (
                  <p className="text-gray-600">Sin información en el periodo</p>
                ) : (
                  <>
                    <TooltipValor valor={formatoPorcentaje(v)} etiqueta="grado de consolidación" />
                    <TooltipValor valor={nivelDeGrado(v)} etiqueta="nivel" />
                  </>
                )}
                <p className="mt-1 text-[11px] text-gray-500">{entidadId === e.id ? 'Clic para volver a la vista nacional' : 'Clic para consultar la entidad'}</p>
              </>
            )}
          />
        </CajaProporcional>
        <MapLegend escala={ESCALA_SESEA} />
      </div>
    </ChartCard>
  );
}
