import { ExternalLink } from 'lucide-react';
import { INSTRUMENTOS } from '@/app/instrumentos';
import { DestacadoCodigos } from '@/modules/codigos-etica/resultados/Destacado';
import { DestacadoSeas } from '@/modules/seas/resultados/Destacado';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { PageHeader } from '@/shared/ui/PageHeader';
import { SampleDataNotice } from '@/shared/ui/SampleDataNotice';

/**
 * Concentrador de tableros de resultados (acceso público). Cada instrumento
 * aporta su panel destacado; al registrar un instrumento nuevo basta con
 * agregar su panel aquí.
 */
export default function ResultadosHubPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/' }, { label: 'Resultados' }]}
        title="Tableros de resultados"
        description="Información reportada por las entidades federativas en cada instrumento de seguimiento. Seleccione un tablero para filtrar por entidad y periodo, consultar las tablas de datos y descargar la base."
        meta={<EtiquetaAcceso />}
      />
      <div className="portal-container flex flex-col gap-8 py-10">
        <SampleDataNotice />
        <div className="grid gap-6 lg:grid-cols-2">
          <DestacadoSeas />
          <DestacadoCodigos />
        </div>

        <section aria-labelledby="titulo-instrumentos" className="card p-6">
          <h2 id="titulo-instrumentos" className="text-lg font-extrabold text-gray-900">
            Acerca de los instrumentos
          </h2>
          <dl className="mt-4 grid gap-6 md:grid-cols-2">
            {INSTRUMENTOS.map((i) => (
              <div key={i.id}>
                <dt className="font-bold text-gray-900">{i.nombre}</dt>
                <dd className="mt-1 text-sm text-gray-600">
                  <p>{i.resumen}</p>
                  <p className="mt-2">
                    <span className="font-semibold text-gray-700">Periodicidad:</span> {i.periodicidad}
                  </p>
                  <p className="mt-2">
                    <a href={i.origen.resultados} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-vino-800 hover:underline">
                      Repositorio de origen del tablero <ExternalLink size={12} aria-hidden />
                    </a>
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
