import { Fragment, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Download, ExternalLink, Eye, FileText, RefreshCw } from 'lucide-react';
import { instrumentoPorId } from '@/app/instrumentos';
import { ENTIDADES_ORDENADAS, resolverEntidad } from '@/shared/data/entidades';
import { CajaProporcional, LlenarAlto } from '@/shared/dataviz/Ajuste';
import { ChartCard, DataTable } from '@/shared/dataviz/ChartCard';
import { AreaLineChart } from '@/shared/dataviz/Charts';
import { MapLegend, MexicoMap } from '@/shared/dataviz/MexicoMap';
import { ESCALA_PORCENTAJE } from '@/shared/dataviz/palette';
import { TooltipValor } from '@/shared/dataviz/Tooltip';
import { DocumentoNoDisponible } from '@/shared/lib/errores';
import { fechaCorta, formatoNumero, formatoPorcentaje } from '@/shared/lib/format';
import { normalizarBusqueda, urlSegura } from '@/shared/lib/text';
import { Loading, LoadError } from '@/shared/ui/AsyncStates';
import { Button } from '@/shared/ui/Button';
import { SearchField } from '@/shared/ui/Controls';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { Pill } from '@/shared/ui/Pill';
import { SampleDataNotice, SampleDataPill } from '@/shared/ui/SampleDataNotice';
import { FilterSelect } from '@/shared/ui/Select';
import { TableroPantalla } from '@/shared/ui/TableroPantalla';
import { useToast } from '@/shared/ui/useToast';
import { descargarResultadosCsv, enlaceInformeCodigos, INFORME_CODIGOS } from '../service';
import type { ResultadoEstado, ResultadosCodigos } from '../types';
import { resumirCodigos, serieAcumulada, useResultadosCodigos } from './datos';

const INSTRUMENTO = instrumentoPorId('codigos-etica');
const FUENTE = 'Fuente: información proporcionada por las Secretarías Ejecutivas de los Sistemas Nacional y Estatales Anticorrupción.';

const CRUMBS = [{ label: 'Inicio', to: '/' }, { label: 'Tableros de resultados', to: '/resultados' }, { label: INSTRUMENTO.nombreCorto }];
const DESCRIPCION =
  'Códigos de ética emitidos por los entes públicos obligados conforme al artículo 16 de la Ley General de Responsabilidades Administrativas y su apego a los Lineamientos emitidos por el Sistema Nacional Anticorrupción.';

function MetaBase() {
  return (
    <>
      <EtiquetaAcceso />
      <Pill tone="neutral" icon={<RefreshCw size={13} className="text-gray-500" aria-hidden />}>
        Se actualiza con cada captura
      </Pill>
      <SampleDataPill />
    </>
  );
}

export default function ResultadosCodigosPage() {
  const consulta = useResultadosCodigos();
  if (consulta.isPending || consulta.isError) {
    return (
      <TableroPantalla crumbs={CRUMBS} title={INSTRUMENTO.nombre} meta={<MetaBase />}>
        {consulta.isPending ? (
          <Loading label="Cargando el tablero…" />
        ) : (
          <LoadError message="No se pudo consultar la información del tablero." onRetry={() => consulta.refetch()} />
        )}
      </TableroPantalla>
    );
  }
  return <Tablero datos={consulta.data} />;
}

function Tablero({ datos }: { datos: ResultadosCodigos }) {
  const [params, setParams] = useSearchParams();
  const { notify } = useToast();
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const resumen = useMemo(() => resumirCodigos(datos), [datos]);

  const entidad = resolverEntidad(params.get('entidad'));
  const estadoSel = entidad ? datos.estados.find((e) => resolverEntidad(e.entidad)?.id === entidad.id) : undefined;
  const esNacional = !entidad || !estadoSel;

  const actual = esNacional ? resumen.nacional : resumen.porEntidad[entidad.id];
  const serie = esNacional ? resumen.serie : serieAcumulada(estadoSel.detalle);
  const nombreVisible = esNacional ? 'Nacional' : entidad.nombre;

  const seleccionar = (id: string | null) => {
    const sig = new URLSearchParams(params);
    if (!id || id === entidad?.id) sig.delete('entidad');
    else sig.set('entidad', id);
    setParams(sig, { replace: true });
  };

  const abrirInforme = async (modo: 'ver' | 'descargar') => {
    setAbriendo(modo);
    try {
      window.open(await enlaceInformeCodigos(modo), '_blank', 'noopener');
    } catch (e) {
      notify({ type: e instanceof DocumentoNoDisponible ? 'info' : 'error', message: (e as Error).message });
    } finally {
      setAbriendo(null);
    }
  };

  const cifras = [
    { label: 'Códigos de ética registrados', value: formatoNumero(actual?.publicados ?? 0), detail: 'Entes que reportan contar con un código publicado.' },
    { label: 'Cumplen con los Lineamientos', value: formatoNumero(actual?.cumplen ?? 0), detail: 'Códigos que contemplan el Acuerdo de Lineamientos (DOF 12/10/2018).' },
    {
      label: 'Porcentaje de cumplimiento',
      value: actual?.porcentaje == null ? 's/d' : formatoPorcentaje(actual.porcentaje),
      detail: 'Proporción de los códigos publicados que cumple los Lineamientos.',
    },
  ];

  return (
    <TableroPantalla
      crumbs={CRUMBS}
      title={INSTRUMENTO.nombre}
      meta={
        <>
          <span aria-live="polite">
            <b className="font-bold text-gray-900">{nombreVisible}</b>
            {esNacional && <span className="text-gray-600"> · {resumen.entidadesConInformacion} de 32 entidades con información registrada</span>}
          </span>
          {!esNacional && (
            <button type="button" onClick={() => seleccionar(null)} className="inline-flex items-center gap-1 text-xs font-semibold text-vino-800 hover:underline">
              <ArrowLeft size={13} aria-hidden /> Vista nacional
            </button>
          )}
          <MetaBase />
        </>
      }
      acerca={
        <>
          <p>{DESCRIPCION}</p>
          <p>Seleccione un estado en el mapa, o en «Entidad federativa», para consultar su detalle; todos los paneles se actualizan.</p>
          <p>
            <b className="text-gray-900">{INFORME_CODIGOS.titulo}.</b> {INFORME_CODIGOS.descripcion} · {INFORME_CODIGOS.ejercicio}.
          </p>
          <SampleDataNotice>
            Catálogo de instituciones genérico y resultados generados para pruebas; los enlaces apuntan a example.org. Lo que se capture en la herramienta de captura de
            Códigos de ética se refleja aquí de inmediato, como en el tablero original.
          </SampleDataNotice>
          <p className="text-xs text-gray-600">{FUENTE}</p>
        </>
      }
      filtros={
        <FilterSelect
          id="ce-entidad"
          label="Entidad federativa"
          className="min-w-[14rem]"
          value={esNacional ? '' : entidad.id}
          onChange={(e) => seleccionar(e.target.value || null)}
          options={[{ value: '', label: 'Nacional' }, ...ENTIDADES_ORDENADAS.map((e) => ({ value: e.id, label: e.nombre }))]}
        />
      }
      acciones={
        <>
          <Button variant="tertiary" size="sm" icon={<Eye size={15} aria-hidden />} loading={abriendo === 'ver'} onClick={() => abrirInforme('ver')}>
            Ver informe {INFORME_CODIGOS.ejercicio}
          </Button>
          <Button variant="tertiary" size="sm" icon={<FileText size={15} aria-hidden />} loading={abriendo === 'descargar'} onClick={() => abrirInforme('descargar')}>
            Informe (PDF)
          </Button>
          <Button variant="tertiary" size="sm" icon={<Download size={15} aria-hidden />} onClick={() => descargarResultadosCsv(datos)}>
            Datos (CSV)
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 tablero:min-h-0 tablero:flex-1 tablero:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.3fr)] tablero:grid-rows-[auto_minmax(0,1fr)] tablero:gap-3">
        <ChartCard
          className="md:col-span-2 tablero:col-span-1 tablero:row-span-2"
          title="Cumplimiento de los Lineamientos por entidad"
          subtitle="Porcentaje de códigos publicados que cumplen los Lineamientos del SNA. Seleccione un estado para consultar su detalle."
          metodo="Para cada entidad: códigos con «¿Cuenta con código? = Sí» y «¿Cumple lineamientos? = Sí», entre el total de códigos con «Sí». Las entidades sin códigos publicados aparecen como «Sin información», distinto de 0 %."
          tabla={
            <DataTable
              caption="Cumplimiento por entidad"
              filas={ENTIDADES_ORDENADAS.map((e) => ({ e, c: resumen.porEntidad[e.id] }))}
              columnas={[
                { key: 'e', label: 'Entidad', render: (f) => f.e.nombre },
                { key: 'p', label: 'Publicados', num: true, render: (f) => f.c?.publicados ?? 0 },
                { key: 'c', label: 'Cumplen', num: true, render: (f) => f.c?.cumplen ?? 0 },
                { key: 't', label: '% cumplimiento', num: true, render: (f) => (f.c?.porcentaje == null ? 'Sin información' : formatoPorcentaje(f.c.porcentaje)) },
              ]}
            />
          }
        >
          <CajaProporcional>
            <MexicoMap
              titulo="Mapa del porcentaje de cumplimiento de los Lineamientos por entidad"
              valores={resumen.valoresMapa}
              escala={ESCALA_PORCENTAJE}
              seleccion={esNacional ? null : entidad.id}
              onSelect={(id) => seleccionar(id)}
              describirValor={(v) => (v === null ? 'sin información' : `${formatoPorcentaje(v)} de cumplimiento`)}
              tooltip={(e) => {
                const c = resumen.porEntidad[e.id];
                return (
                  <>
                    <p className="mb-1 font-bold text-gray-900">{e.nombre}</p>
                    {!c || c.porcentaje === null ? (
                      <p className="text-gray-600">Sin códigos publicados registrados</p>
                    ) : (
                      <>
                        <TooltipValor valor={formatoPorcentaje(c.porcentaje)} etiqueta="cumplimiento" />
                        <TooltipValor valor={c.publicados} etiqueta="códigos publicados" />
                        <TooltipValor valor={c.cumplen} etiqueta="cumplen lineamientos" />
                      </>
                    )}
                  </>
                );
              }}
            />
          </CajaProporcional>
          <div className="mt-3 shrink-0 tablero:mt-2">
            <MapLegend escala={ESCALA_PORCENTAJE} titulo="Cumplimiento de los Lineamientos" />
          </div>
        </ChartCard>

        <section className="card p-5 tablero:p-4" aria-label={`Cifras principales: ${nombreVisible}`}>
          <dl className="divide-y divide-gray-200">
            {cifras.map((c) => (
              <div key={c.label} className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-3 py-2.5 first:pt-0 last:pb-0 tablero:py-2">
                <dt className="col-start-2 row-start-1 min-w-0">
                  <span className="block text-sm font-semibold text-gray-800">{c.label}</span>
                  <span className="block text-xs text-gray-600 tablero-bajo:hidden">{c.detail}</span>
                </dt>
                <dd className="num col-start-1 row-start-1 text-2xl font-extrabold tracking-tight text-gray-900">{c.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <ChartCard
          className="tablero:col-start-2 tablero:row-start-2"
          title="Códigos publicados acumulados por año"
          subtitle={`${nombreVisible}: códigos de ética registrados según su año de publicación.`}
          tabla={
            <DataTable
              caption="Códigos acumulados por año de publicación"
              filas={serie}
              columnas={[
                { key: 'a', label: 'Año', render: (f) => f.x },
                { key: 'v', label: 'Códigos acumulados', num: true, render: (f) => f.y.toLocaleString('es-MX') },
              ]}
            />
          }
        >
          {serie.length ? (
            <LlenarAlto>
              {(alto) => (
                <AreaLineChart data={serie} etiquetaSerie="códigos acumulados" ariaLabel={`Códigos publicados acumulados por año, ${nombreVisible}`} alto={Math.max(160, alto)} />
              )}
            </LlenarAlto>
          ) : (
            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">Sin códigos publicados registrados.</p>
          )}
        </ChartCard>

        <ResumenPorEntidad
          className="md:col-span-2 tablero:col-span-1 tablero:col-start-3 tablero:row-span-2 tablero:row-start-1"
          estados={datos.estados}
          seleccion={esNacional ? null : entidad.id}
        />
      </div>
      <p className="mt-3 shrink-0 text-[11px] text-gray-500 tablero:mt-2">{FUENTE}</p>
    </TableroPantalla>
  );
}

function ResumenPorEntidad({ estados, seleccion, className = '' }: { estados: ResultadoEstado[]; seleccion: string | null; className?: string }) {
  const [busqueda, setBusqueda] = useState('');
  const [abiertas, setAbiertas] = useState<Set<string>>(new Set());

  const filas = useMemo(() => {
    const q = normalizarBusqueda(busqueda);
    return estados
      .map((e) => ({ e, ent: resolverEntidad(e.entidad) }))
      .filter(({ ent }) => (seleccion ? ent?.id === seleccion : true))
      .filter(({ e, ent }) => !q || normalizarBusqueda(ent?.nombre ?? e.entidad).includes(q))
      .sort((a, b) => (a.ent?.nombre ?? a.e.entidad).localeCompare(b.ent?.nombre ?? b.e.entidad, 'es'));
  }, [estados, busqueda, seleccion]);

  const alternar = (k: string) =>
    setAbiertas((prev) => {
      const s = new Set(prev);
      if (s.has(k)) s.delete(k);
      else s.add(k);
      return s;
    });

  return (
    <section className={`card flex flex-col p-5 sm:p-6 tablero:min-h-0 tablero:p-4 ${className}`} aria-labelledby="resumen-entidad">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between tablero:flex-col tablero:items-stretch tablero:gap-2">
        <div>
          <h3 id="resumen-entidad" className="text-base font-extrabold text-gray-900">
            Resumen por entidad
          </h3>
          <p className="mt-1 text-sm text-gray-600 tablero:mt-0.5 tablero:text-xs tablero-bajo:hidden">
            Instituciones emisoras, códigos con liga registrada e instituciones destinatarias. Despliegue una entidad para ver cada institución.
          </p>
        </div>
        {!seleccion && <SearchField value={busqueda} onChange={setBusqueda} placeholder="Buscar entidad" label="Buscar entidad" className="sm:w-64 tablero:w-full" />}
      </div>
      <div className="mt-4 overflow-x-auto tablero:mt-3 tablero:min-h-0 tablero:flex-1 tablero:overflow-auto">
        <table className="data-table [&>thead_th]:sticky [&>thead_th]:top-0 [&>thead_th]:z-10">
          <thead>
            <tr>
              <th scope="col" className="w-10">
                <span className="sr-only">Desplegar</span>
              </th>
              <th scope="col">Entidad</th>
              <th scope="col" className="text-right" title="Instituciones emisoras">
                Emisoras
              </th>
              <th scope="col" className="text-right" title="Códigos con liga registrada">
                Con liga
              </th>
              <th scope="col" className="text-right" title="Instituciones destinatarias">
                Destinatarias
              </th>
            </tr>
          </thead>
          <tbody>
            {filas.map(({ e, ent }) => {
              const k = e.entidad;
              const abierta = abiertas.has(k) || !!seleccion;
              const idDetalle = `detalle-${ent?.id ?? k}`;
              return (
                <Fragment key={k}>
                  <tr>
                    <td>
                      <button
                        type="button"
                        onClick={() => alternar(k)}
                        aria-expanded={abierta}
                        aria-controls={idDetalle}
                        className="rounded p-1 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                        disabled={!e.detalle.length}
                        aria-label={`${abierta ? 'Ocultar' : 'Mostrar'} detalle de ${ent?.nombre ?? k}`}
                      >
                        <ChevronRight size={16} className={`transition-transform ${abierta ? 'rotate-90' : ''}`} aria-hidden />
                      </button>
                    </td>
                    <td className="font-semibold text-gray-900">{ent?.nombre ?? k}</td>
                    <td className="num text-right">{e.instituciones || <span className="whitespace-nowrap text-xs text-gray-500">Sin información</span>}</td>
                    <td className="num text-right">{e.codigos_con_link}</td>
                    <td className="num text-right">{e.num_obligadas.toLocaleString('es-MX')}</td>
                  </tr>
                  {abierta && e.detalle.length > 0 && (
                    <tr id={idDetalle}>
                      <td colSpan={5} className="bg-gray-50 p-0">
                        <div className="overflow-x-auto p-3">
                          <table className="data-table bg-white text-[13px]">
                            <thead>
                              <tr>
                                <th scope="col">Institución</th>
                                <th scope="col">¿Cuenta con código?</th>
                                <th scope="col">Enlace</th>
                                <th scope="col">Fecha de publicación</th>
                                <th scope="col">¿Cumple lineamientos?</th>
                                <th scope="col" className="text-right">
                                  Instituciones destinatarias
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {e.detalle.map((d) => {
                                const url = urlSegura(d.link);
                                return (
                                  <tr key={d.nombre}>
                                    <td>{d.nombre}</td>
                                    <td>{d.cuenta_codigo || '—'}</td>
                                    <td>
                                      {url ? (
                                        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-vino-800 hover:underline">
                                          Ver enlace <ExternalLink size={12} aria-hidden />
                                        </a>
                                      ) : (
                                        '—'
                                      )}
                                    </td>
                                    <td className="num">{d.fecha_publicacion ? fechaCorta(d.fecha_publicacion) : '—'}</td>
                                    <td>{d.cumple_lineamientos || '—'}</td>
                                    <td className="num text-right">{d.num_instituciones || '—'}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {!filas.length && <p className="py-6 text-center text-sm text-gray-600">No hay entidades que coincidan con la búsqueda.</p>}
      </div>
    </section>
  );
}
