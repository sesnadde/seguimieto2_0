import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Database, FileStack, FileText, FlaskConical } from 'lucide-react';
import { instrumentoPorId } from '@/app/instrumentos';
import { ENTIDADES_ORDENADAS, resolverEntidad } from '@/shared/data/entidades';
import { textoTrimestre } from '@/shared/lib/format';
import { Loading, LoadError } from '@/shared/ui/AsyncStates';
import { IS_MOCK } from '@/config/env';
import { SampleDataNotice } from '@/shared/ui/SampleDataNotice';
import { FilterSelect } from '@/shared/ui/Select';
import { BotonBanda, TableroPantalla } from '@/shared/ui/TableroPantalla';
import { useToast } from '@/shared/ui/useToast';
import { AvancesImplementacion, Designaciones, FichaEspecialVista, NivelConsolidacion, PdnInterconectados, Profesionalizacion } from './components/Paneles';
import { MapaConsolidacion } from './components/MapaConsolidacion';
import { filasDelPeriodo, gradoPorEntidad, idEntidadDeFila, periodosDisponibles, useFilasSesea, type Periodo } from './datos';
import { calcularIndicadores } from './lib/indicadores';
import { NACIONAL, type TipoDocumento } from './lib/constants';
import type { FilaDatos } from './lib/types';
import { descargarBaseSesea, DocumentoNoDisponible, enlaceDocumentoSesea, fichasEspeciales } from './service';

const INSTRUMENTO = instrumentoPorId('seas');
/** Título del tablero SESEA original, que esta vista reproduce. */
const TITULO = 'Tablero sobre la situación de los Sistemas Estatales Anticorrupción';
const CRUMBS = [{ label: 'Inicio', to: '/' }, { label: 'Tableros de resultados', to: '/resultados' }, { label: INSTRUMENTO.nombreCorto }];
const DESCRIPCION =
  'Situación de los Sistemas Estatales Anticorrupción: grado de consolidación de la política estatal, avances de su implementación, designaciones, interconexión a la Plataforma Digital Nacional y profesionalización.';
const FUENTE = 'Fuente: Informe Trimestral sobre la situación de los Sistemas Estatales Anticorrupción, SESNA.';

/** Rótulo de datos de prueba sobre la franja vino (texto e icono, sin pastilla). */
function MuestraEnBanda() {
  if (!IS_MOCK) return null;
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-ocre-200">
      <FlaskConical size={13} aria-hidden /> Datos de prueba
    </span>
  );
}

export default function ResultadosSeasPage() {
  const consulta = useFilasSesea();

  if (consulta.isPending || consulta.isError) {
    return (
      <TableroPantalla variante="banda" crumbs={CRUMBS} title={TITULO} meta={<MuestraEnBanda />}>
        {consulta.isPending ? (
          <Loading label="Cargando el tablero…" />
        ) : (
          <LoadError message="No se pudo consultar la información del tablero." onRetry={() => consulta.refetch()} />
        )}
      </TableroPantalla>
    );
  }
  return <Tablero filas={consulta.data} />;
}

function Tablero({ filas }: { filas: FilaDatos[] }) {
  const [params, setParams] = useSearchParams();
  const { notify } = useToast();
  const [descargando, setDescargando] = useState<string | null>(null);

  const periodos = useMemo(() => periodosDisponibles(filas), [filas]);
  const anios = useMemo(() => [...new Set(periodos.map((p) => p.anio))], [periodos]);

  // ── Periodo: ?anio=&trimestre= (por defecto, el más reciente) ──
  const periodo: Periodo = useMemo(() => {
    const anio = Number(params.get('anio'));
    const trimestre = Number(params.get('trimestre'));
    return periodos.find((p) => p.anio === anio && p.trimestre === trimestre) ?? periodos.find((p) => p.anio === anio) ?? periodos[0];
  }, [params, periodos]);
  const trimestresDelAnio = periodos.filter((p) => p.anio === periodo.anio).map((p) => p.trimestre).sort((a, b) => a - b);

  const delPeriodo = useMemo(() => filasDelPeriodo(filas, periodo), [filas, periodo]);
  const grados = useMemo(() => gradoPorEntidad(delPeriodo), [delPeriodo]);

  // ── Entidad: ?entidad= admite clave (MEX), nombre o variante ("Estado de México") ──
  const entidad = resolverEntidad(params.get('entidad'));
  const filaEntidad = entidad ? delPeriodo.find((f) => idEntidadDeFila(f) === entidad.id) : undefined;
  const esNacional = !entidad || !filaEntidad;
  const nombreDatos = esNacional ? NACIONAL : filaEntidad.nom_ent;
  const nombreVisible = esNacional ? 'Nacional' : entidad.nombre;

  const ind = useMemo(() => calcularIndicadores(delPeriodo, nombreDatos), [delPeriodo, nombreDatos]);
  const ficha = !esNacional && !ind.hayInformacion ? fichasEspeciales()[filaEntidad.nom_ent] ?? fichasEspeciales()[entidad.nombre] : undefined;

  const actualizar = (cambios: Record<string, string | null>) => {
    const siguiente = new URLSearchParams(params);
    for (const [k, v] of Object.entries(cambios)) {
      if (v === null || v === '') siguiente.delete(k);
      else siguiente.set(k, v);
    }
    setParams(siguiente, { replace: true });
  };

  const seleccionar = (id: string) => actualizar({ entidad: entidad?.id === id ? null : id });
  const volver = () => actualizar({ entidad: null });

  const cambiarAnio = (valor: string) => {
    const anio = Number(valor);
    const ultimo = periodos.find((p) => p.anio === anio);
    actualizar({ anio: valor, trimestre: ultimo ? String(ultimo.trimestre) : null });
  };

  const descargarPdf = async (tipo: TipoDocumento) => {
    setDescargando(tipo);
    try {
      const url = await enlaceDocumentoSesea(tipo, periodo.anio, periodo.trimestre);
      window.open(url, '_blank', 'noopener');
    } catch (e) {
      notify({ type: e instanceof DocumentoNoDisponible ? 'info' : 'error', message: (e as Error).message });
    } finally {
      setDescargando(null);
    }
  };

  const descargarBase = async () => {
    setDescargando('datos');
    try {
      await descargarBaseSesea(filas);
    } catch (e) {
      notify({ type: 'error', message: (e as Error).message });
    } finally {
      setDescargando(null);
    }
  };

  const etiquetaPeriodo = `${textoTrimestre(periodo.trimestre)} de ${periodo.anio}`;

  return (
    <TableroPantalla
      variante="banda"
      crumbs={CRUMBS}
      title={TITULO}
      meta={
        <>
          <span className="sr-only" aria-live="polite">
            {nombreVisible}, {etiquetaPeriodo}
          </span>
          <MuestraEnBanda />
        </>
      }
      acerca={
        <>
          <p>{DESCRIPCION}</p>
          <p>
            Seleccione un estado en el mapa, o en «Entidad», para consultar su información; todos los paneles se actualizan. Cada panel tiene su vista de tabla
            (icono de tabla, arriba a la derecha).
          </p>
          <SampleDataNotice>
            Muestra generada a partir de la base del {etiquetaPeriodo} del tablero original. Al conectar el backend, el tablero leerá la tabla institucional
            «dashboard_sesea» sin cambios en esta vista.
          </SampleDataNotice>
          <p className="text-xs text-gray-600">
            {FUENTE} La vista nacional de designaciones incluye a la Ciudad de México y excluye a Oaxaca; para Titular SESEA se consideran 31 posiciones.
          </p>
        </>
      }
      filtros={
        <>
          <FilterSelect
            tono="banda"
            id="seas-anio"
            label="Año"
            value={String(periodo.anio)}
            onChange={(e) => cambiarAnio(e.target.value)}
            options={anios.map((a) => ({ value: String(a), label: String(a) }))}
          />
          <FilterSelect
            tono="banda"
            id="seas-trimestre"
            label="Trimestre"
            value={String(periodo.trimestre)}
            onChange={(e) => actualizar({ anio: String(periodo.anio), trimestre: e.target.value })}
            options={trimestresDelAnio.map((t) => ({ value: String(t), label: textoTrimestre(t) }))}
          />
          <FilterSelect
            tono="banda"
            id="seas-entidad"
            label="Entidad"
            className="min-w-[14rem]"
            value={esNacional ? '' : entidad.id}
            onChange={(e) => actualizar({ entidad: e.target.value || null })}
            options={[{ value: '', label: 'Nacional' }, ...ENTIDADES_ORDENADAS.map((e) => ({ value: e.id, label: e.nombre }))]}
          />
        </>
      }
      acciones={
        <>
          <BotonBanda etiqueta="Descargar la base de datos (CSV)" icono={<Database size={18} aria-hidden />} cargando={descargando === 'datos'} onClick={descargarBase} />
          <BotonBanda etiqueta={`Fichas estatales del ${etiquetaPeriodo} (PDF)`} icono={<FileStack size={18} aria-hidden />} cargando={descargando === 'fichas'} onClick={() => descargarPdf('fichas')} />
          <BotonBanda etiqueta={`Informe del ${etiquetaPeriodo} (PDF)`} icono={<FileText size={18} aria-hidden />} cargando={descargando === 'informe'} onClick={() => descargarPdf('informe')} />
        </>
      }
    >
      {ficha ? (
        <FichaEspecialVista ficha={ficha} entidad={nombreVisible} onVolver={volver} />
      ) : (
        /*
         * Composición del tablero original: a la izquierda, el mapa sobre los
         * avances; a la derecha, designaciones, la fila PDN | profesionalización
         * y los niveles de consolidación. Las envolturas usan «contents» fuera
         * del tablero para que, en pantallas pequeñas, los paneles fluyan.
         */
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 tablero:min-h-0 tablero:flex-1 tablero:grid-cols-[minmax(0,1fr)_minmax(0,1.28fr)] tablero:gap-2">
          <div className="contents tablero:flex tablero:min-h-0 tablero:flex-col tablero:gap-2">
            <MapaConsolidacion
              className="md:col-span-2 tablero:flex-1"
              ind={ind}
              grados={grados}
              entidadId={esNacional ? null : entidad.id}
              entidadNombre={nombreVisible}
              esNacional={esNacional}
              anio={periodo.anio}
              trimestre={periodo.trimestre}
              onSeleccionar={seleccionar}
              onVolver={volver}
            />
            <AvancesImplementacion className="md:col-span-2 md:order-last tablero:order-none tablero:flex-none" etapas={ind.etapas} esNacional={esNacional} entidad={nombreVisible} />
          </div>
          <div className="contents tablero:flex tablero:min-h-0 tablero:flex-col tablero:gap-2">
            <Designaciones className="md:col-span-2 tablero:flex-none" ind={ind} esNacional={esNacional} />
            <div className="contents tablero:grid tablero:min-h-0 tablero:flex-1 tablero:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] tablero:gap-2">
              <PdnInterconectados ind={ind} />
              <Profesionalizacion capacitadas={ind.capacitadas} paa={ind.paa} />
            </div>
            <NivelConsolidacion className="md:col-span-2 tablero:flex-none" ind={ind} esNacional={esNacional} />
          </div>
        </div>
      )}
    </TableroPantalla>
  );
}
