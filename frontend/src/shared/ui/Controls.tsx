import { useId, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { OPCIONES_POR_PAGINA } from '@/shared/lib/paginacion';

/* ───────────────────────── Búsqueda ───────────────────────── */

export function SearchField({
  value,
  onChange,
  placeholder = 'Buscar…',
  label = 'Buscar',
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="input-base pl-9 pr-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:bg-gray-100"
          aria-label="Limpiar búsqueda"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/* ───────────────────────── Pestañas de filtro ───────────────────────── */

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** Filtro de una sola opción con apariencia de pestañas (poder de gobierno, categoría…). */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-x-6 border-b border-gray-200">
      {options.map((o) => {
        const activo = o.value === value;
        // Pestaña subrayada (sin pastilla): la opción activa lleva un trazo inferior y texto más oscuro.
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => onChange(o.value)}
            className={`-mb-px inline-flex min-h-[44px] items-center gap-1.5 border-b-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vino-700 ${
              activo ? 'border-vino-700 text-gray-900' : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className={`num text-xs ${activo ? 'text-gray-700' : 'text-gray-500'}`}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Paginación ───────────────────────── */

export function Pagination({
  pagina,
  totalPaginas,
  total,
  porPagina,
  onPagina,
  onPorPagina,
  sustantivo = ['registro', 'registros'],
}: {
  pagina: number;
  totalPaginas: number;
  total: number;
  porPagina: number;
  onPagina: (p: number) => void;
  onPorPagina?: (n: number) => void;
  sustantivo?: [string, string];
}) {
  const desde = total === 0 ? 0 : porPagina <= 0 ? 1 : (pagina - 1) * porPagina + 1;
  const hasta = porPagina <= 0 ? total : Math.min(pagina * porPagina, total);
  const id = useId();
  return (
    <div className="flex flex-col gap-3 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
      <p className="num" aria-live="polite">
        {total === 0 ? 'Sin resultados' : `${desde}–${hasta} de ${total.toLocaleString('es-MX')} ${total === 1 ? sustantivo[0] : sustantivo[1]}`}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {onPorPagina && (
          <label htmlFor={id} className="flex items-center gap-2">
            Mostrar
            <select
              id={id}
              value={porPagina}
              onChange={(e) => onPorPagina(Number(e.target.value))}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm focus:border-vino-700 focus:outline-none"
            >
              {OPCIONES_POR_PAGINA.map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? 'Todos' : n}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex items-center gap-1">
          <PagerButton onClick={() => onPagina(pagina - 1)} disabled={pagina <= 1} label="Página anterior">
            <ChevronLeft size={16} />
          </PagerButton>
          <span className="num px-2">
            {pagina} / {totalPaginas}
          </span>
          <PagerButton onClick={() => onPagina(pagina + 1)} disabled={pagina >= totalPaginas} label="Página siguiente">
            <ChevronRight size={16} />
          </PagerButton>
        </div>
      </div>
    </div>
  );
}

function PagerButton({ children, label, ...props }: { children: ReactNode; label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="rounded-lg border border-gray-300 bg-white p-1.5 text-gray-700 transition-colors hover:border-vino-700 hover:text-vino-800 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/* ───────────────────────── Vacío ───────────────────────── */

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-gray-400">{icon}</div>}
      <p className="font-bold text-gray-800">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-gray-600">{children}</div>}
    </div>
  );
}
