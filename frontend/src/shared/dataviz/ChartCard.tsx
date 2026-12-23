import { useId, useState, type ReactNode } from 'react';
import { BarChart3, Info, Table2 } from 'lucide-react';

/**
 * Marco común de toda gráfica: título, nota de lectura, información de
 * método (desplegable), alternancia gráfica ↔ tabla y nota de fuente. La vista
 * de tabla es el equivalente accesible de cada gráfica.
 *
 * En los tableros de una sola pantalla (variante `tablero:`) el marco llena
 * la celda de la rejilla: el contenido se reparte el alto y, si no cabe, se
 * desplaza dentro del panel. «Cómo se calcula» se abre como panel flotante
 * para no empujar la gráfica.
 *
 * La variante `sesea` reproduce las tarjetas del tablero SESEA original:
 * fondo blanco sin borde, sombra suave, título en mayúsculas vino y la
 * información de método como un botón (i) junto al título.
 */
export function ChartCard({
  title,
  subtitle,
  metodo,
  tabla,
  fuente,
  acciones,
  children,
  className = '',
  id,
  variante = 'estandar',
}: {
  title: string;
  subtitle?: ReactNode;
  metodo?: ReactNode;
  tabla?: ReactNode;
  fuente?: ReactNode;
  acciones?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  variante?: 'estandar' | 'sesea';
}) {
  const [verTabla, setVerTabla] = useState(false);
  const tituloId = useId();
  const sesea = variante === 'sesea';
  const marco = sesea
    ? 'rounded-xl bg-white px-4 py-3 shadow-[0_1px_6px_rgb(22_26_29/0.08)] tablero:min-h-0 tablero:px-3.5 tablero:py-2.5 tablero-bajo:py-2'
    : 'card p-5 sm:p-6 tablero:min-h-0 tablero:p-4 tablero-bajo:p-3.5';
  return (
    <section className={`flex flex-col ${marco} ${className}`} aria-labelledby={tituloId} id={id}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {sesea ? (
            <div className="flex items-center gap-2">
              <h3 id={tituloId} className="text-[13px] font-bold uppercase leading-snug tracking-[0.06em] text-vino-700">
                {title}
              </h3>
              {metodo && (
                <details className="group relative">
                  <summary
                    title="Cómo se calcula"
                    className="flex h-5 w-5 cursor-pointer list-none items-center justify-center rounded-full border border-gray-400 text-gray-600 hover:border-vino-700 hover:text-vino-700 [&::-webkit-details-marker]:hidden"
                  >
                    <Info size={12} aria-hidden />
                    <span className="sr-only">Cómo se calcula</span>
                  </summary>
                  <div className="absolute left-0 top-full z-20 mt-1.5 w-[min(24rem,80vw)] rounded-lg border border-gray-200 bg-white p-3 text-xs leading-relaxed text-gray-700 shadow-raised">
                    {metodo}
                  </div>
                </details>
              )}
            </div>
          ) : (
            <h3 id={tituloId} className="text-base font-extrabold text-gray-900">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className={sesea ? 'mt-0.5 text-xs leading-snug text-gray-600 tablero-bajo:hidden' : 'mt-1 text-sm text-gray-600 tablero:mt-0.5 tablero:text-xs tablero-bajo:hidden'}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {acciones}
          {tabla && (
            <button
              type="button"
              onClick={() => setVerTabla((v) => !v)}
              aria-pressed={verTabla}
              title={verTabla ? 'Ver gráfica' : 'Ver tabla'}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100 tablero:-mr-1 tablero:-mt-0.5 tablero:p-1.5"
            >
              {verTabla ? <BarChart3 size={14} aria-hidden /> : <Table2 size={14} aria-hidden />}
              <span className="tablero:sr-only">{verTabla ? 'Ver gráfica' : 'Ver tabla'}</span>
            </button>
          )}
        </div>
      </div>
      {metodo && !sesea && (
        <details className="group relative mt-2 text-sm tablero:mt-1">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-vino-800 hover:underline">
            <Info size={13} aria-hidden /> Cómo se calcula
          </summary>
          <div className="mt-2 rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-700 tablero:absolute tablero:left-0 tablero:top-full tablero:z-20 tablero:mt-1 tablero:w-96 tablero:border tablero:border-gray-200 tablero:bg-white tablero:shadow-raised">{metodo}</div>
        </details>
      )}
      <div className={`${sesea ? 'mt-2 tablero-bajo:mt-1.5' : 'mt-4 tablero:mt-3 tablero-bajo:mt-2'} flex-1 tablero:flex tablero:min-h-0 tablero:flex-col tablero:overflow-auto`}>
        {verTabla && tabla ? <div className="max-h-[28rem] overflow-auto tablero:max-h-none">{tabla}</div> : children}
      </div>
      {fuente && <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500 tablero:mt-2 tablero:pt-2 tablero:text-[11px] tablero:leading-snug tablero-bajo:hidden">{fuente}</p>}
    </section>
  );
}

/** Tabla simple para la vista accesible de las gráficas. */
export function DataTable<T>({
  columnas,
  filas,
  caption,
}: {
  columnas: { key: string; label: string; num?: boolean; render: (f: T) => ReactNode }[];
  filas: T[];
  caption: string;
}) {
  return (
    <table className="data-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {columnas.map((c) => (
            <th key={c.key} scope="col" className={c.num ? 'text-right' : ''}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((f, i) => (
          <tr key={i}>
            {columnas.map((c) => (
              <td key={c.key} className={c.num ? 'num text-right' : ''}>
                {c.render(f)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
