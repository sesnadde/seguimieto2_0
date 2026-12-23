import { useState, type CSSProperties } from 'react';
import { ArrowLeft, BarChart3, CalendarCheck2, ClipboardCheck, FileText, Link2, LineChart, Network, PlayCircle, UserRound, Users } from 'lucide-react';
import { ChartCard, DataTable } from '@/shared/dataviz/ChartCard';
import { BarList } from '@/shared/dataviz/Charts';
import { ESCALA_SESEA, textoSobre } from '@/shared/dataviz/palette';
import { formatoNumero, formatoPorcentaje } from '@/shared/lib/format';
import { Modal } from '@/shared/ui/Modal';
import { NIVELES_CONSOLIDACION } from '../lib/constants';
import type { Designacion, Etapa, FichaEspecial, FilaPaa, Indicadores, Sistema } from '../lib/types';

/*
 * Paneles del tablero SEAS con el lenguaje visual del tablero SESEA original
 * (sesnadde/tablero-sesea): tarjetas blancas sin borde, títulos en mayúsculas
 * vino, mosaicos de designaciones, anillos de la PDN y la fila de niveles
 * N0–N4 coloreada con la misma rampa del mapa. Los marcos interiores son
 * siempre grises neutros. Todos están pensados para la rejilla de una sola
 * pantalla (variante `tablero:`) y vuelven al flujo normal en pantallas
 * pequeñas.
 */

/** Colores de los iconos de designaciones (tablero original, `COLORES_TARJETAS`). */
const COLORES_DESIGNACION = ['#4F7187', '#397D86', '#6F8F82', '#7D8790', '#82758F'];

const es = (n: number) => n.toLocaleString('es-MX');

/* ─────────────── Grado de consolidación de la política anticorrupción (N0–N4) ─────────────── */

export function NivelConsolidacion({ ind, esNacional, className }: { ind: Indicadores; esNacional: boolean; className?: string }) {
  const [textoCompleto, setTextoCompleto] = useState(false);
  const nivelActual = ind.nivelConsolidacion !== null ? NIVELES_CONSOLIDACION[ind.nivelConsolidacion] : undefined;
  const texto = !ind.hayInformacion || (ind.nivelConsolidacion === null && !ind.textoConsolidacion) ? 'Sin información.' : ind.textoConsolidacion ?? '';
  const textoLargo = texto.length > 220;

  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Grado de consolidación de la política anticorrupción"
      subtitle={esNacional ? 'Número de entidades en cada nivel de consolidación en la implementación de la PEA.' : 'Nivel de consolidación en la implementación de la PEA.'}
      tabla={
        <DataTable
          caption="Niveles de consolidación"
          filas={NIVELES_CONSOLIDACION.map((n, i) => ({ ...n, conteo: ind.distribucionNiveles[i] ?? 0 }))}
          columnas={[
            { key: 'n', label: 'Nivel', render: (f) => <b>{f.nivel}</b> },
            { key: 'r', label: 'Rango', render: (f) => f.rango },
            { key: 'd', label: 'Descripción', render: (f) => f.descripcion },
            ...(esNacional ? [{ key: 'c', label: 'Entidades', num: true, render: (f: { conteo: number }) => f.conteo }] : []),
          ]}
        />
      }
    >
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Niveles de consolidación">
        {NIVELES_CONSOLIDACION.map((n, i) => {
          const color = ESCALA_SESEA.colores[i];
          const conteo = ind.distribucionNiveles[i] ?? 0;
          const activo = esNacional ? conteo > 0 : ind.nivelConsolidacion === i;
          return (
            <li
              key={n.nivel}
              aria-current={!esNacional && activo ? 'true' : undefined}
              title={`${n.nivel} (${n.rango}): ${n.descripcion}`}
              className={`flex flex-col items-center justify-center rounded-lg px-1 py-1.5 text-center leading-tight transition-opacity ${activo ? '' : esNacional ? 'opacity-45' : 'opacity-30'}`}
              style={{ background: color, color: textoSobre(color) }}
            >
              <span className="text-base font-bold tablero-bajo:text-sm">{n.nivel}</span>
              <span className="num text-[11px]">{n.rango}</span>
              {esNacional && ind.hayInformacion && (
                <span className="num mt-0.5 text-[11px]">
                  <b className="text-sm">{conteo}</b> {conteo === 1 ? 'entidad' : 'entidades'}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {!esNacional && (
        <div className="mt-2 flex gap-2.5 text-xs leading-relaxed text-gray-800">
          {nivelActual && <b className="shrink-0 font-bold text-vino-700">{nivelActual.nivel}</b>}
          <div className="min-w-0">
            <p className={textoLargo && !textoCompleto ? 'line-clamp-3 tablero:line-clamp-2' : ''}>{texto}</p>
            {textoLargo && (
              <button type="button" onClick={() => setTextoCompleto((v) => !v)} aria-expanded={textoCompleto} className="font-semibold text-vino-700 hover:underline">
                {textoCompleto ? 'Ver menos' : 'Ver texto completo'}
              </button>
            )}
          </div>
        </div>
      )}
    </ChartCard>
  );
}

/* ─────────────────────── Avances de la implementación ─────────────────────── */

const ICONOS_ETAPA = [ClipboardCheck, FileText, PlayCircle, LineChart, CalendarCheck2];

export function AvancesImplementacion({
  etapas,
  esNacional,
  entidad,
  className,
}: {
  etapas: Etapa[];
  esNacional: boolean;
  entidad: string;
  className?: string;
}) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const ultimaActiva = etapas.reduce((m, e, i) => (e.activa ? i : m), -1);
  const etapa = abierta === null ? null : etapas[abierta];

  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Avances de la implementación"
      subtitle={esNacional ? 'Entidades que han concluido cada etapa de la política estatal.' : 'Fechas registradas para cada etapa de la política estatal.'}
      fuente={!esNacional ? 'Los hitos se presentan según su secuencia de implementación. Cuando las fechas oficiales no siguen un orden cronológico, la visualización prioriza el orden de las etapas.' : undefined}
      tabla={
        <DataTable
          caption="Avances de la implementación"
          filas={etapas}
          columnas={[
            { key: 'e', label: 'Etapa', render: (f) => f.nombre },
            { key: 'v', label: esNacional ? 'Entidades' : 'Fecha', render: (f) => f.valor },
            ...(!esNacional
              ? [
                  {
                    key: 'l',
                    label: 'Documento',
                    render: (f: Etapa) =>
                      f.link ? (
                        <a href={f.link} target="_blank" rel="noopener noreferrer" className="text-vino-800 underline">
                          Consultar
                        </a>
                      ) : (
                        '—'
                      ),
                  },
                ]
              : []),
          ]}
        />
      }
    >
      <ol className="relative grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-1 tablero:my-auto">
        {/* Línea de progreso (solo cuando las etapas van en fila) */}
        <span className="absolute left-[10%] right-[10%] top-[21px] hidden h-[3px] bg-gray-200 sm:block tablero-bajo:top-[17px]" aria-hidden />
        <span
          className="absolute left-[10%] top-[21px] hidden h-[3px] bg-vino-700 transition-all sm:block tablero-bajo:top-[17px]"
          style={{ width: `${Math.max(0, ultimaActiva) * 20}%` }}
          aria-hidden
        />
        {etapas.map((e, i) => {
          const Icono = ICONOS_ETAPA[i] ?? ClipboardCheck;
          const conDetalle = !esNacional && !!e.texto;
          const circulo = (
            <span
              className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[2.5px] tablero-bajo:h-9 tablero-bajo:w-9 ${
                e.activa ? 'border-vino-700 bg-white text-vino-700' : 'border-gray-200 bg-gray-50 text-gray-300'
              }`}
            >
              <Icono size={19} strokeWidth={1.75} aria-hidden />
            </span>
          );
          return (
            <li key={e.nombre} className="flex items-center gap-3 sm:flex-col sm:gap-1 sm:px-1 sm:text-center">
              {conDetalle ? (
                <button
                  type="button"
                  onClick={() => setAbierta(i)}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vino-700 focus-visible:ring-offset-2"
                  aria-label={`Ver información de la etapa ${e.nombre}`}
                >
                  {circulo}
                </button>
              ) : (
                circulo
              )}
              <div className="flex min-w-0 flex-1 flex-col sm:items-center">
                <p className={`text-[11px] font-semibold leading-tight sm:min-h-[2.5em] ${e.activa ? 'text-gray-900' : 'text-gray-500'}`}>{e.nombre}</p>
                {!esNacional && e.link && (
                  <a
                    href={e.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Consultar documento: ${e.nombre}`}
                    aria-label={`Consultar documento: ${e.nombre}`}
                    className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 text-vino-700 hover:bg-gray-100"
                  >
                    <Link2 size={13} aria-hidden />
                  </a>
                )}
                <p className={`num mt-0.5 text-xs font-bold sm:mt-auto ${e.activa ? 'text-vino-900' : 'text-gray-500'}`}>{e.valor}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <Modal open={!!etapa} onClose={() => setAbierta(null)} title={etapa?.nombre ?? ''}>
        {etapa && (
          <div>
            <p className="text-sm text-gray-700">
              {entidad} · <span className="num font-semibold text-vino-800">{etapa.valor}</span>
            </p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">{etapa.texto}</p>
            {etapa.link && (
              <a href={etapa.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-vino-800 hover:underline">
                Consultar documento <Link2 size={14} aria-hidden />
              </a>
            )}
          </div>
        )}
      </Modal>
    </ChartCard>
  );
}

/* ─────────────────────── Designaciones vigentes ─────────────────────── */

export function Designaciones({ ind, esNacional, className }: { ind: Indicadores; esNacional: boolean; className?: string }) {
  const valor = (d: Designacion) => {
    if (d.clave === 'tit' && !esNacional) return d.vigentes === 1 ? 'Sí' : 'No';
    return ind.hayInformacion || (esNacional && d.clave === 'tit') ? es(d.vigentes) : 's/d';
  };
  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Designaciones vigentes"
      subtitle="Integrantes designados respecto de las posiciones que corresponden."
      tabla={
        <DataTable
          caption="Designaciones vigentes por órgano"
          filas={ind.designaciones}
          columnas={[
            { key: 'o', label: 'Órgano', render: (f) => f.titulo },
            { key: 'v', label: 'Vigentes', num: true, render: (f) => valor(f) },
            { key: 't', label: 'Posiciones', num: true, render: (f) => (f.clave === 'tit' && !esNacional ? '1' : f.total) },
          ]}
        />
      }
    >
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {ind.designaciones.map((d, i) => {
          const Icono = d.icono === 'persona' ? UserRound : Users;
          const color = COLORES_DESIGNACION[i % COLORES_DESIGNACION.length];
          const conMeta = !(d.clave === 'tit' && !esNacional) && (ind.hayInformacion || esNacional);
          return (
            <li
              key={d.clave}
              className="flex flex-col gap-1 rounded-[10px] border border-gray-200 px-2.5 py-2 tablero-bajo:py-1.5"
              style={{ background: `linear-gradient(180deg, ${color}1f 0%, #ffffff 78%)` }}
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] text-white" style={{ background: color }}>
                <Icono size={15} aria-hidden />
              </span>
              <p className="min-h-[2.4em] text-[11px] font-semibold leading-tight text-gray-900">{d.titulo}</p>
              <p className="num mt-auto pt-1 text-[1.6rem] font-bold leading-none text-gray-900 tablero-bajo:text-[1.35rem]">{valor(d)}</p>
              <p className="num text-[11px] text-gray-600">{conMeta ? `de ${es(d.total)}` : '\u00a0'}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 border-t border-gray-200 pt-1.5 text-xs text-gray-600 tablero-bajo:mt-1.5 tablero-bajo:pt-1">
        {ind.hayInformacion ? (
          <>
            Total de designaciones vigentes
            <b className="num text-base font-bold text-vino-700">{es(ind.designacionesVigentes)}</b>
            <span className="num">de {es(ind.designacionesTotal)}</span>
            {esNacional && <span className="ml-auto text-[11px] text-gray-500">Incluye a la Ciudad de México y excluye a Oaxaca.</span>}
          </>
        ) : (
          'Sin información disponible para el periodo seleccionado.'
        )}
      </p>
    </ChartCard>
  );
}

/* ─────────────────────── Entes interconectados a la PDN ─────────────────────── */

/** Anillo de avance (porcentaje) con la clave del sistema al centro. */
function Anillo({ porcentaje, etiqueta, descripcion }: { porcentaje: number; etiqueta: string; descripcion: string }) {
  const pct = Math.max(0, Math.min(100, porcentaje));
  return (
    <span
      role="img"
      aria-label={descripcion}
      className="flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-full tablero-bajo:h-12 tablero-bajo:w-12"
      style={{ background: `conic-gradient(#9b2247 ${pct}%, #ece7e9 0)` } as CSSProperties}
    >
      <span className="flex h-[2.95rem] w-[2.95rem] items-center justify-center rounded-full bg-white text-base font-bold text-vino-900 tablero-bajo:h-[2.3rem] tablero-bajo:w-[2.3rem] tablero-bajo:text-sm">
        {etiqueta}
      </span>
    </span>
  );
}

export function PdnInterconectados({ ind, className }: { ind: Indicadores; className?: string }) {
  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Entes interconectados a la PDN"
      subtitle="Entes públicos que reportan información en cada sistema de la Plataforma Digital Nacional."
      tabla={
        <DataTable
          caption="Interconexión por sistema"
          filas={ind.sistemas}
          columnas={[
            { key: 's', label: 'Sistema', render: (f: Sistema) => `${f.titulo}. ${f.nombre}` },
            { key: 'e', label: 'Entes', num: true, render: (f) => es(f.entes) },
            { key: 't', label: 'Total', num: true, render: (f) => es(f.total) },
            { key: 'p', label: '%', num: true, render: (f) => formatoPorcentaje(f.porcentaje) },
          ]}
        />
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,0.85fr)] items-center gap-3 tablero:flex-1">
        <ul className="grid grid-cols-2 gap-x-2 gap-y-3 tablero:gap-y-2">
          {ind.sistemas.map((s) => (
            <li key={s.clave} className="flex flex-col items-center gap-1 text-center" title={`${s.titulo}. ${s.nombre}`}>
              <Anillo
                porcentaje={ind.hayInformacion ? s.porcentaje : 0}
                etiqueta={s.titulo}
                descripcion={ind.hayInformacion ? `${s.titulo}: ${formatoPorcentaje(s.porcentaje)} de entes interconectados` : `${s.titulo}: sin información`}
              />
              {ind.hayInformacion ? (
                <p className="num text-xs leading-tight">
                  <b className="font-bold text-gray-900">{es(s.entes)}</b> <span className="text-gray-600">de {es(s.total)}</span>
                  <span className="block font-semibold text-vino-700">{formatoPorcentaje(s.porcentaje)}</span>
                </p>
              ) : (
                <p className="text-xs text-gray-600">Sin información</p>
              )}
            </li>
          ))}
        </ul>
        <span className="h-full min-h-[6rem] w-px bg-gray-200" aria-hidden />
        <div className="flex flex-col items-center gap-1 text-center">
          <Network size={30} strokeWidth={1.75} className="text-vino-700" aria-hidden />
          <p className="text-xs font-semibold leading-tight text-gray-900">Total de interconexiones</p>
          <p className="num leading-tight">
            <b className="text-2xl font-bold text-gray-900">{ind.hayInformacion ? es(ind.pdnEntes) : 's/d'}</b>
            {ind.hayInformacion && <span className="block text-xs text-gray-600">de {es(ind.pdnTotal)}</span>}
          </p>
          {ind.hayInformacion && <p className="num text-xs font-semibold text-vino-700">{formatoPorcentaje(ind.pdnPorcentaje)}</p>}
        </div>
      </div>
    </ChartCard>
  );
}

/* ─────────────────────── Profesionalización ─────────────────────── */

export function Profesionalizacion({ capacitadas, paa, className }: { capacitadas: number | null; paa: FilaPaa[]; className?: string }) {
  // «Otras N instituciones» agrupa el resto y siempre va al final.
  const esOtras = (f: FilaPaa) => f.institucion.startsWith('Otras ');
  const ordenadas = [...paa.filter((f) => !esOtras(f)).sort((a, b) => b.personas - a.personas), ...paa.filter(esOtras)];
  return (
    <ChartCard
      variante="sesea"
      className={className}
      title="Profesionalización"
      tabla={
        <DataTable
          caption="Personas capacitadas por la PAA, por institución"
          filas={ordenadas}
          columnas={[
            { key: 'i', label: 'Institución', render: (f) => f.institucion_completa },
            { key: 'p', label: 'Personas', num: true, render: (f) => es(f.personas) },
          ]}
        />
      }
    >
      <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
        <BarChart3 size={26} strokeWidth={2.25} className="shrink-0 text-vino-700" aria-hidden />
        <span className="num text-[2rem] font-bold leading-none text-vino-700 tablero-bajo:text-[1.6rem]">{formatoNumero(capacitadas)}</span>
        <span className="text-xs leading-snug text-gray-800">Personas servidoras públicas capacitadas por las SESEA</span>
      </div>
      <p className="mb-1.5 mt-2 text-[11px] font-semibold text-gray-600">
        Personas servidoras públicas capacitadas por la{' '}
        <abbr title="Plataforma de Aprendizaje Anticorrupción" className="no-underline">
          PAA
        </abbr>
      </p>
      {ordenadas.length ? (
        <BarList
          densa
          anchoEtiqueta="7rem"
          ariaLabel="Personas capacitadas por la PAA, por institución"
          data={ordenadas.map((f) => ({ id: f.institucion, label: f.institucion, value: f.personas, detalle: f.institucion_completa }))}
          color="#9b2247"
        />
      ) : (
        <p className="py-2 text-sm text-gray-600">Sin registros de la PAA en el periodo.</p>
      )}
    </ChartCard>
  );
}

/* ─────────────────────── Ficha de situación especial ─────────────────────── */

export function FichaEspecialVista({ ficha, entidad, onVolver }: { ficha: FichaEspecial; entidad: string; onVolver: () => void }) {
  return (
    <div className="flex flex-col gap-6 tablero:min-h-0 tablero:flex-1 tablero:gap-3 tablero:overflow-auto">
      <button type="button" onClick={onVolver} className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-vino-800 hover:underline">
        <ArrowLeft size={16} aria-hidden /> Regresar a la vista nacional
      </button>
      <article className="card overflow-hidden">
        <header className="bg-vino-900 px-6 py-6 text-white sm:px-8">
          <h2 className="text-3xl font-extrabold text-white">{entidad}</h2>
          <p className="mt-2 text-lg font-semibold text-vino-100">{ficha.situacion_actual}</p>
          <p className="mt-3 text-sm text-vino-100/90">Situación institucional especial: información de carácter institucional no sujeta a actualización trimestral.</p>
        </header>
        <div className="grid gap-8 px-6 py-6 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
          <section>
            <h3 className="text-base font-extrabold text-gray-900">Situación actual</h3>
            <p className="mt-2 leading-relaxed text-gray-700">{ficha.situacion_institucional}</p>
          </section>
          <section>
            <h3 className="text-base font-extrabold text-gray-900">Hechos relevantes</h3>
            <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-gray-700 marker:text-vino-700">
              {ficha.hechos_relevantes.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </section>
        </div>
        <section className="border-t border-gray-100 px-6 py-6 sm:px-8">
          <h3 className="text-base font-extrabold text-gray-900">Línea de tiempo</h3>
          <ol className="mt-4 grid gap-6 border-l-2 border-gray-200 pl-6 md:grid-cols-2 md:border-l-0 md:pl-0 xl:grid-cols-3">
            {ficha.linea_tiempo.map((ev, i) => (
              <li key={i} className="relative md:border-t-2 md:border-gray-200 md:pt-4">
                <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-vino-700 ring-4 ring-white md:-top-[7px] md:left-0" aria-hidden />
                <p className="font-extrabold text-vino-800">{ev.fecha}</p>
                <ul className="mt-1 flex flex-col gap-1 text-sm text-gray-700">
                  {ev.eventos.map((t, j) => (
                    <li key={j}>{t}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}
