import { useMemo, useState } from 'react';
import { Download, ExternalLink, Eye, FileText, UserRound } from 'lucide-react';
import { INSTRUMENTOS, instrumentoPorId, ACENTOS } from '@/app/instrumentos';
import { useAuth } from '@/auth/useAuth';
import { periodosDisponibles, useFilasSesea } from '@/modules/seas/resultados/datos';
import { DocumentoNoDisponible } from '@/shared/lib/errores';
import { normalizarBusqueda } from '@/shared/lib/text';
import { Button } from '@/shared/ui/Button';
import { EmptyState, FilterTabs, SearchField } from '@/shared/ui/Controls';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { PageHeader, SectionHeading } from '@/shared/ui/PageHeader';
import { Pill } from '@/shared/ui/Pill';
import { SampleDataNotice } from '@/shared/ui/SampleDataNotice';
import { FilterSelect } from '@/shared/ui/Select';
import { useToast } from '@/shared/ui/useToast';
import { DOCUMENTOS_FIJOS, enlaceDocumento, informesSeas, type Categoria, type Documento } from './catalogo';

type FiltroCategoria = 'todas' | Categoria;

export default function DocumentosPage() {
  const { usuario } = useAuth();
  const seas = useFilasSesea();
  const [categoria, setCategoria] = useState<FiltroCategoria>('todas');
  const [instrumento, setInstrumento] = useState('');
  const [ejercicio, setEjercicio] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const documentos = useMemo(() => [...informesSeas(seas.data ? periodosDisponibles(seas.data) : []), ...DOCUMENTOS_FIJOS], [seas.data]);
  const ejercicios = [...new Set(documentos.map((d) => d.ejercicio).filter((x): x is number => !!x))].sort((a, b) => b - a);

  const filtrados = documentos.filter((d) => {
    const q = normalizarBusqueda(busqueda);
    return (
      (categoria === 'todas' || d.categoria === categoria) &&
      (!instrumento || d.instrumento === instrumento) &&
      (!ejercicio || d.ejercicio === Number(ejercicio)) &&
      (!q || normalizarBusqueda(`${d.titulo} ${d.descripcion} ${d.tipo}`).includes(q))
    );
  });
  const informes = filtrados.filter((d) => d.categoria === 'informe');
  const consulta = filtrados.filter((d) => d.categoria === 'consulta');

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/' }, { label: 'Documentos' }]}
        title="Documentos"
        description="Informes de los instrumentos de seguimiento y documentos normativos de consulta, en un solo repositorio."
        meta={
          <>
            <EtiquetaAcceso restringido />
            <Pill tone="neutral" icon={<UserRound size={13} className="text-gray-500" aria-hidden />}>
              {usuario?.nombre}
            </Pill>
          </>
        }
      />

      <div className="border-b border-gray-200 bg-white">
        <div className="portal-container flex flex-col gap-4 py-4">
          <FilterTabs<FiltroCategoria>
            label="Categoría"
            value={categoria}
            onChange={setCategoria}
            options={[
              { value: 'todas', label: 'Todos', count: documentos.length },
              { value: 'informe', label: 'A. Informes', count: documentos.filter((d) => d.categoria === 'informe').length },
              { value: 'consulta', label: 'B. Documentos de consulta', count: documentos.filter((d) => d.categoria === 'consulta').length },
            ]}
          />
          <div className="flex flex-wrap items-end gap-3">
            <FilterSelect
              id="doc-instrumento"
              label="Instrumento"
              value={instrumento}
              onChange={(e) => setInstrumento(e.target.value)}
              options={[{ value: '', label: 'Todos' }, ...INSTRUMENTOS.map((i) => ({ value: i.id, label: i.nombreCorto }))]}
            />
            <FilterSelect
              id="doc-ejercicio"
              label="Ejercicio"
              value={ejercicio}
              onChange={(e) => setEjercicio(e.target.value)}
              options={[{ value: '', label: 'Todos' }, ...ejercicios.map((a) => ({ value: String(a), label: String(a) }))]}
            />
            <SearchField value={busqueda} onChange={setBusqueda} placeholder="Buscar por título o tema" label="Buscar documentos" className="min-w-[16rem] flex-1" />
          </div>
        </div>
      </div>

      <div className="portal-container flex flex-col gap-10 py-8">
        <SampleDataNotice>
          El catálogo es real (documentos y ubicación en el almacenamiento de cada aplicativo); la descarga de los archivos se habilita al conectar el backend. La Ley
          General de Responsabilidades Administrativas se abre desde su fuente oficial pública.
        </SampleDataNotice>

        {filtrados.length === 0 && <EmptyState title="Sin documentos">No hay documentos que coincidan con los filtros seleccionados.</EmptyState>}

        {informes.length > 0 && (
          <section aria-labelledby="sec-informes">
            <SectionHeading id="sec-informes" title="A. Informes" description="Informes de seguimiento por instrumento y ejercicio." />
            <div className="flex flex-col gap-8">
              {INSTRUMENTOS.filter((i) => informes.some((d) => d.instrumento === i.id)).map((i) => {
                const delInstrumento = informes.filter((d) => d.instrumento === i.id);
                const anios = [...new Set(delInstrumento.map((d) => d.ejercicio))].sort((a, b) => (b ?? 0) - (a ?? 0));
                return (
                  <div key={i.id}>
                    <h3 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
                      <span className={`h-3 w-3 rounded-sm ${ACENTOS[i.acento].solido}`} aria-hidden />
                      {i.nombre}
                    </h3>
                    {anios.map((a) => (
                      <div key={a ?? 'sin'} className="mt-3">
                        <h4 className="mb-2 text-sm font-bold text-gray-700">Ejercicio {a}</h4>
                        <ul className="grid gap-3 md:grid-cols-2">
                          {delInstrumento
                            .filter((d) => d.ejercicio === a)
                            .map((d) => (
                              <FichaDocumento key={d.id} doc={d} />
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {consulta.length > 0 && (
          <section aria-labelledby="sec-consulta">
            <SectionHeading id="sec-consulta" title="B. Documentos de consulta" description="Marco normativo y guías de apoyo para la operación de los instrumentos." />
            <ul className="grid gap-3 md:grid-cols-2">
              {consulta.map((d) => (
                <FichaDocumento key={d.id} doc={d} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

function FichaDocumento({ doc }: { doc: Documento }) {
  const { notify } = useToast();
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const instrumento = doc.instrumento ? instrumentoPorId(doc.instrumento) : null;

  const abrir = async (modo: 'ver' | 'descargar') => {
    setAbriendo(modo);
    try {
      window.open(await enlaceDocumento(doc, modo), '_blank', 'noopener');
    } catch (e) {
      notify({ type: e instanceof DocumentoNoDisponible ? 'info' : 'error', message: (e as Error).message });
    } finally {
      setAbriendo(null);
    }
  };

  return (
    <li className="card flex gap-4 p-4">
      <span className="flex h-14 w-11 shrink-0 flex-col items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-vino-700">
        <FileText size={18} aria-hidden />
        <span className="mt-0.5 text-[10px] font-bold text-gray-600">{doc.formato}</span>
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="font-bold leading-snug text-gray-900">{doc.titulo}</h4>
        <p className="mt-0.5 text-xs text-gray-600">{[doc.tipo, instrumento?.nombreCorto, doc.periodo].filter(Boolean).join(' · ')}</p>
        <p className="mt-1 text-sm text-gray-600">{doc.descripcion}</p>
        {doc.fuentePublica && <p className="mt-1 text-xs text-gray-500">Fuente oficial: {doc.fuentePublica}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={doc.urlPublica ? <ExternalLink size={14} aria-hidden /> : <Eye size={14} aria-hidden />} loading={abriendo === 'ver'} onClick={() => abrir('ver')}>
            Consultar
          </Button>
          {!doc.urlPublica && (
            <Button size="sm" variant="tertiary" icon={<Download size={14} aria-hidden />} loading={abriendo === 'descargar'} onClick={() => abrir('descargar')}>
              Descargar
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
