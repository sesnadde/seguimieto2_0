import { useState } from 'react';
import { FieldMessage } from './Input';
import { idDesdeEtiqueta } from './campos';

interface MoneyInputProps {
  label: string;
  value: number | '';
  onChange: (v: number | '') => void;
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
}

function formatMXN(n: number): string {
  return n.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** Importe en pesos: muestra separadores de miles fuera de foco y número crudo al editar. */
export function MoneyInput({ label, value, onChange, required, error, hint, disabled, readOnly, id }: MoneyInputProps) {
  const [focused, setFocused] = useState(false);
  const inputId = id ?? idDesdeEtiqueta(label);

  const displayValue = focused
    ? value === ''
      ? ''
      : String(value)
    : value === ''
      ? ''
      : formatMXN(Number(value));

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className={`field-label ${required ? 'field-required' : ''}`}>
        {label}
        {!required && <span className="ml-1 text-gray-500 font-normal text-xs">(Opcional)</span>}
      </label>
      <div
        className={`flex items-center overflow-hidden rounded-lg border transition-colors ${
          error
            ? 'border-red-500 focus-within:ring-2 focus-within:ring-red-600/20'
            : 'border-gray-300 focus-within:border-vino-700 focus-within:ring-2 focus-within:ring-vino-700/20'
        } ${readOnly ? 'bg-gray-50' : 'bg-white'} ${disabled ? 'bg-gray-50 opacity-60' : ''}`}
      >
        <span className="select-none border-r border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600" aria-hidden>
          $
        </span>
        <input
          id={inputId}
          type={focused ? 'number' : 'text'}
          min={0}
          step={0.01}
          inputMode="decimal"
          value={displayValue}
          readOnly={readOnly}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v === '' ? '' : Number(v));
          }}
          className="num flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none disabled:cursor-not-allowed"
        />
        <span className="select-none px-3 py-2 text-xs text-gray-500">MXN</span>
      </div>
      <FieldMessage error={error} hint={hint} />
    </div>
  );
}
