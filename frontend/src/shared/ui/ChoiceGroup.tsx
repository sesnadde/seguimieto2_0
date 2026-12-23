import { useId } from 'react';
import { FieldMessage } from './Input';

export interface Choice<T extends string | boolean> {
  value: T;
  label: string;
  /** Opción "negativa": se marca en gris oscuro en lugar del color de marca. */
  negativa?: boolean;
}

interface ChoiceGroupProps<T extends string | boolean> {
  label: string;
  value: T | null;
  onChange: (v: T) => void;
  choices: Choice<T>[];
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
  /** Oculta "(Opcional)" cuando la pregunta no es obligatoria. */
  sinIndicadorOpcional?: boolean;
}

/**
 * Pregunta de opción única con botones segmentados (Sí / No / …). Es un
 * `radiogroup` accesible: cada opción es un `role="radio"` con `aria-checked`.
 */
export function ChoiceGroup<T extends string | boolean>({
  label,
  value,
  onChange,
  choices,
  required,
  error,
  hint,
  disabled,
  sinIndicadorOpcional,
}: ChoiceGroupProps<T>) {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-1">
      <span id={labelId} className={`field-label ${required ? 'field-required' : ''}`}>
        {label}
        {!required && !sinIndicadorOpcional && <span className="ml-1 text-gray-500 font-normal text-xs">(Opcional)</span>}
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {choices.map((c) => {
          const activo = value === c.value;
          return (
            <button
              key={String(c.value)}
              type="button"
              role="radio"
              aria-checked={activo}
              disabled={disabled}
              onClick={() => onChange(c.value)}
              className={`rounded-lg border px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vino-700 focus-visible:ring-offset-1 ${
                activo
                  ? c.negativa
                    ? 'border-gray-700 bg-gray-700 text-white'
                    : 'border-vino-700 bg-vino-700 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-vino-700'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      <FieldMessage error={error} hint={hint} />
    </div>
  );
}
