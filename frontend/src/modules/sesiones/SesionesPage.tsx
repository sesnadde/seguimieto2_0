import { useMemo, useState } from 'react';
import { ExternalLink, PlayCircle, Search } from 'lucide-react';
import { normalizarBusqueda } from '@/shared/lib/text';
import { Loading, LoadError } from '@/shared/ui/AsyncStates';
import { EmptyState, FilterTabs, SearchField } from '@/shared/ui/Controls';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Pill } from '@/shared/ui/Pill';
import { SampleDataNotice, SampleDataPill } from '@/shared/ui/SampleDataNotice';
import { FilterSelect } from '@/shared/ui/Select';
import { enlaceSesion, useSesiones, type Sesion } from './datos';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export default function SesionesPage() {
  const consulta = useSesiones();
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/' }, { label: 'Sesiones' }]}
        title="Sesiones del Sistema Nacional Anticorrupción"
        description="Transmisiones de las sesiones públicas de los órganos del Sistema Nacional Anticorrupción, ordenadas de la más reciente a la más antigua."
        meta={
          <>
            <EtiquetaAcceso />
            <SampleDataPill />
          </>
        }
      />
      {consulta.isPending ? (
        <Loading label="Cargando sesiones…" />
      ) : consulta.isError ? (
        <LoadError message="No se pudo consultar el catálogo de sesiones." onRetry={() => consulta.refetch()} />
      ) : (
        <Listado sesiones={consulta.data} />
      )}
    </>
  );
}

function Listado({ sesiones }: { sesiones: Sesion[] }) {
  const [organo, setOrgano] = useState('todos');
  const [anio, setAnio] = useState('');
  const [tipo, setTipo] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const organos = [...new Set(sesiones.map((s) => s.organo))];
  const anios = [...new Set(sesiones.map((s) => s.anio))].sort((a, b) => b - a);

  const filtradas = useMemo(() => {
    const q = normalizarBusqueda(busqueda);
    return sesiones.filter(
      (s) =>
        (organo === 'todos' || s.organo === organo) &&
        (!anio || s.anio === Number(anio)) &&
        (!tipo || s.tipo === tipo) &&
        (!q || normalizarBusqueda(`${s.titulo} ${s.descripcion}`).includes(q)),
    );
  }, [sesiones, organo, anio, tipo, busqueda]);

  const porAnio = anios.map((a) => ({ anio: a, lista: filtradas.filter((s) => s.anio === a) })).filter((g) => g.lista.length);

  return (
    <>
      <div className="border-b border-gray-200 bg-white">
        <div className="portal-container flex flex-col gap-4 py-4">
          <FilterTabs
            label="Órgano"
            value={organo}
            onChange={setOrgano}
            options={[{ value: 'todos', label: 'Todos los órganos', count: sesiones.length }, ...organos.map((o) => ({ value: o, label: o, count: sesiones.filter((s) => s.organo === o).length }))]}
          />
          <div className="flex flex-wrap items-end gap-3">
            <FilterSelect id="ses-anio" label="Año" value={anio} onChange={(e) => setAnio(e.target.value)} options={[{ value: '', label: 'Todos' }, ...anios.map((a) => ({ value: String(a), label: String(a) }))]} />
            <FilterSelect
              id="ses-tipo"
              label="Tipo de sesión"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              options={[
                { value: '', label: 'Todas' },
                { value: 'Ordinaria', label: 'Ordinarias' },
                { value: 'Extraordinaria', label: 'Extraordinarias' },
              ]}
            />
            <SearchField value={busqueda} onChange={setBusqueda} placeholder="Buscar por tema" label="Buscar sesiones" className="min-w-[16rem] flex-1" />
          </div>
        </div>
      </div>

      <div className="portal-container flex flex-col gap-8 py-8">
        <SampleDataNotice>
          Catálogo ilustrativo sin identificadores de video reales: «Buscar en YouTube» abre la búsqueda de la sesión. Al cargar el catálogo institucional, cada
          sesión enlazará directamente a su transmisión.
        </SampleDataNotice>

        {porAnio.length === 0 && <EmptyState title="Sin sesiones">No hay sesiones que coincidan con los filtros seleccionados.</EmptyState>}

        {porAnio.map(({ anio: a, lista }) => (
          <section key={a} aria-labelledby={`ses-${a}`}>
            <h2 id={`ses-${a}`} className="mb-4 flex items-baseline gap-3 text-2xl font-extrabold text-gray-900">
              {a}
              <span className="text-sm font-semibold text-gray-500">
                {lista.length} sesi{lista.length === 1 ? 'ón' : 'ones'}
              </span>
            </h2>
            <ol className="relative flex flex-col gap-3 border-l-2 border-gray-200 pl-6">
              {lista.map((s) => (
                <TarjetaSesion key={s.id} sesion={s} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

function TarjetaSesion({ sesion: s, compacta = false }: { sesion: Sesion; compacta?: boolean }) {
  const { url, directo } = enlaceSesion(s);
  const [, m, d] = s.fecha.split('-').map(Number);
  return (
    <li className={`relative ${compacta ? '' : ''}`}>
      {!compacta && <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full bg-vino-700 ring-4 ring-white" aria-hidden />}
      <article className="card card-interactive relative flex items-stretch gap-4 p-4">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-50 py-2 text-center">
          <span className="num text-2xl font-extrabold leading-none text-gray-900">{d}</span>
          <span className="mt-1 text-xs font-bold uppercase text-gray-600">{MESES[m - 1]}</span>
          <span className="num text-[11px] text-gray-500">{s.anio}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold leading-snug text-gray-900">
            <a href={url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 hover:text-vino-800 focus-visible:outline-none">
              {s.titulo}
            </a>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Pill tone={s.tipo === 'Extraordinaria' ? 'warning' : 'neutral'}>Sesión {s.tipo.toLowerCase()}</Pill>
            {!compacta && <span className="text-xs text-gray-600">{s.organo}</span>}
          </p>
          {!compacta && <p className="mt-1 text-sm text-gray-600">{s.descripcion}</p>}
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-vino-800">
            {directo ? <PlayCircle size={14} aria-hidden /> : <Search size={14} aria-hidden />}
            {directo ? 'Ver transmisión en YouTube' : 'Buscar en YouTube'}
            <ExternalLink size={12} aria-hidden />
          </p>
        </div>
      </article>
    </li>
  );
}
