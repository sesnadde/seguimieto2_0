import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-sm text-gray-600">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => {
          const ultimo = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
              {c.to && !ultimo ? (
                <Link to={c.to} className="rounded hover:text-vino-800 hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={ultimo ? 'page' : undefined} className={ultimo ? 'font-semibold text-gray-800' : ''}>
                  {c.label}
                </span>
              )}
              {!ultimo && <ChevronRight size={14} className="text-gray-400" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
  meta?: ReactNode;
  /** Fondo gris sutil y borde inferior (cabecera de sección). */
  band?: boolean;
}

/**
 * Encabezado estándar de página: migas, título, descripción, metadatos y
 * acciones. No lleva antetítulo: el nivel de acceso, el periodo y demás datos de
 * contexto van en `meta`, debajo de la descripción.
 */
export function PageHeader({ title, description, crumbs, actions, meta, band = true }: PageHeaderProps) {
  return (
    <header className={band ? 'border-b border-gray-200 bg-gray-50' : ''}>
      <div className="portal-container py-8 sm:py-10">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">{title}</h1>
            {description && <div className="lede mt-3">{description}</div>}
            {meta && <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">{meta}</div>}
          </div>
          {actions && <div className="flex flex-wrap gap-2 lg:justify-end">{actions}</div>}
        </div>
      </div>
    </header>
  );
}

/** Encabezado de sección dentro de una página (sin antetítulo). */
export function SectionHeading({
  id,
  title,
  description,
  actions,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className="text-2xl font-extrabold text-gray-900">
          {title}
        </h2>
        {description && <p className="mt-2 text-gray-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
