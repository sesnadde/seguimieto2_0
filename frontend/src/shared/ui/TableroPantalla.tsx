import { useState, type ReactNode } from 'react';
import { Info, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { Breadcrumbs, type Crumb } from './PageHeader';

/**
 * Marco de un tablero de resultados pensado para verse completo en una sola
 * pantalla de escritorio (variante `tablero:` de Tailwind: ≥ 1024 px de ancho
 * y ≥ 600 px de alto).
 *
 * Dos variantes de encabezado:
 *  - `estandar`: migas y título junto a los filtros; debajo, los metadatos
 *    junto a las descargas (tablero de Códigos de ética).
 *  - `banda`: franja vino del tablero SESEA original, con el título en
 *    mayúsculas, los filtros sobre la franja y las descargas como botones de
 *    icono. Las migas quedan para lectores de pantalla.
 *
 * La descripción, la fuente y la nota de datos de prueba viven en «Acerca del
 * tablero» (un diálogo), para no restar alto a las gráficas. El cuerpo ocupa
 * el alto restante de la ventana; cada panel reparte su espacio y, si aun así
 * no cabe, se desplaza por dentro, nunca la página. En pantallas pequeñas todo
 * vuelve al flujo normal de la página.
 */
export function TableroPantalla({
  crumbs,
  title,
  meta,
  acerca,
  filtros,
  acciones,
  children,
  variante = 'estandar',
}: {
  crumbs: Crumb[];
  title: string;
  /** Contexto en línea bajo el título: selección, periodo, acceso, datos de prueba. */
  meta?: ReactNode;
  /** Contenido del diálogo «Acerca del tablero». */
  acerca?: ReactNode;
  filtros?: ReactNode;
  acciones?: ReactNode;
  children: ReactNode;
  variante?: 'estandar' | 'banda';
}) {
  const [abierto, setAbierto] = useState(false);
  const banda = variante === 'banda';

  const botonAcerca = acerca && (
    <button
      type="button"
      onClick={() => setAbierto(true)}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 ${
        banda ? 'text-ocre-200 focus-visible:ring-white' : 'text-vino-800 focus-visible:ring-vino-700'
      }`}
    >
      <Info size={13} aria-hidden /> Acerca del tablero
    </button>
  );

  const dialogo = acerca && (
    <Modal open={abierto} onClose={() => setAbierto(false)} title={`Acerca del tablero: ${title}`} size="lg">
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-gray-700">{acerca}</div>
    </Modal>
  );

  if (banda) {
    return (
      <div className="flex flex-col bg-[#f2efec] tablero:h-[calc(100dvh-var(--header-h))]">
        <div className="tablero-container shrink-0 pt-3 tablero:pt-2">
          <div className="sr-only">
            <Breadcrumbs items={crumbs} />
          </div>
          <header className="grid gap-x-5 gap-y-3 rounded-xl bg-[linear-gradient(90deg,#611232_0%,#9b2247_55%)] px-5 py-3 shadow-[0_2px_10px_rgb(22_26_29/0.14)] lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center tablero:py-2">
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold uppercase leading-tight tracking-[0.04em] text-white [text-wrap:balance]">{title}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/85">
                {meta}
                {botonAcerca}
              </div>
            </div>
            {filtros && (
              <div role="group" aria-label="Filtros del tablero" className="flex flex-wrap items-end gap-3">
                {filtros}
              </div>
            )}
            {acciones && <div className="flex flex-wrap items-center gap-2 lg:self-end lg:pb-0.5">{acciones}</div>}
          </header>
        </div>
        <div className="tablero-container flex flex-1 flex-col py-3 tablero:min-h-0 tablero:py-2">{children}</div>
        {dialogo}
      </div>
    );
  }

  return (
    <div className="flex flex-col tablero:h-[calc(100dvh-var(--header-h))]">
      <header className="shrink-0 border-b border-gray-200 bg-gray-50">
        <div className="tablero-container grid gap-x-8 gap-y-2 py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end tablero-bajo:gap-y-1.5 tablero-bajo:py-2">
          <div className="min-w-0">
            {/* En pantallas bajas las migas ceden su alto; «Resultados» sigue marcado en el menú. */}
            <div className="tablero-bajo:sr-only">
              <Breadcrumbs items={crumbs} />
            </div>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight text-gray-900 [text-wrap:balance] tablero:text-xl">{title}</h1>
          </div>
          {filtros ? (
            <div role="group" aria-label="Filtros del tablero" className="flex flex-wrap items-end gap-3 lg:justify-end">
              {filtros}
            </div>
          ) : (
            <span className="hidden lg:block" />
          )}
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
            {meta}
            {botonAcerca}
          </div>
          {acciones && <div className="-mx-2 flex flex-wrap items-center gap-x-1 gap-y-1 lg:justify-end">{acciones}</div>}
        </div>
      </header>
      <div className="tablero-container flex flex-1 flex-col py-4 tablero:min-h-0 tablero:py-3">{children}</div>
      {dialogo}
    </div>
  );
}

/** Botón de descarga con icono sobre la franja del tablero (variante `banda`). */
export function BotonBanda({ etiqueta, icono, onClick, cargando = false }: { etiqueta: string; icono: ReactNode; onClick: () => void; cargando?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={cargando}
      aria-label={etiqueta}
      title={etiqueta}
      className="flex h-9 w-10 items-center justify-center rounded-[7px] bg-white text-vino-700 transition hover:-translate-y-px hover:bg-ocre-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-vino-700 disabled:cursor-progress disabled:opacity-75"
    >
      {cargando ? <Loader2 size={17} className="animate-spin" aria-hidden /> : icono}
    </button>
  );
}
