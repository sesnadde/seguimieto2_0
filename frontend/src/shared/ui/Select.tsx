import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { FieldMessage } from './Input';
import { controlClasses, idDesdeEtiqueta } from './campos';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

/** Lista desplegable con etiqueta (formularios de captura). */
export function Select({ label, required, error, hint, options, placeholder, id, className = '', ...props }: SelectProps) {
  const inputId = id ?? idDesdeEtiqueta(label);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className={`field-label ${required ? 'field-required' : ''}`}>
        {label}
        {!required && <span className="ml-1 text-gray-500 font-normal text-xs">(Opcional)</span>}
      </label>
      <SelectControl id={inputId} options={options} placeholder={placeholder} error={error} className={className} {...props} />
      <FieldMessage error={error} hint={hint} />
    </div>
  );
}

interface SelectControlProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

/** Control desplegable sin etiqueta propia: para barras de filtros. */
function SelectControl({ options, placeholder, error, className = '', ...props }: SelectControlProps) {
  return (
    <div className="relative">
      <select
        aria-invalid={!!error || undefined}
        {...props}
        className={controlClasses(error, `appearance-none pr-9 ${className}`)}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden />
    </div>
  );
}

/** Filtro con etiqueta compacta encima (año, trimestre, entidad…). */
export function FilterSelect({
  label,
  id,
  tono = 'claro',
  className = '',
  ...props
}: SelectControlProps & { label: string; id: string; /** `banda`: sobre la franja vino del tablero SESEA. */ tono?: 'claro' | 'banda' }) {
  const banda = tono === 'banda';
  return (
    <div className="flex min-w-[9rem] flex-col gap-1">
      <label htmlFor={id} className={banda ? 'text-xs font-semibold uppercase tracking-[0.04em] text-white' : 'text-xs font-semibold text-gray-600'}>
        {label}
      </label>
      <SelectControl id={id} className={`${banda ? '!border-transparent font-semibold' : ''} ${className}`} {...props} />
    </div>
  );
}
