import { type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';
import { controlClasses, idDesdeEtiqueta } from './campos';

/**
 * Campos de formulario de la plataforma. Conservan la API de los controles de
 * la captura SEAS (label, required, error, hint) para que todos los módulos de
 * captura se comporten igual: asterisco en obligatorios, "(Opcional)" en el
 * resto, error con icono y pista debajo.
 */

interface FieldWrapperProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}

function FieldWrapper({ label, required, error, hint, children, htmlFor }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className={`field-label ${required ? 'field-required' : ''}`}>
        {label}
        {!required && <span className="ml-1 text-gray-500 font-normal text-xs">(Opcional)</span>}
      </label>
      {children}
      <FieldMessage error={error} hint={hint} />
    </div>
  );
}

export function FieldMessage({ error, hint }: { error?: string; hint?: string }) {
  if (error) {
    return (
      <p className="field-error" role="alert">
        <AlertCircle size={12} aria-hidden />
        {error}
      </p>
    );
  }
  return hint ? <p className="field-hint">{hint}</p> : null;
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
}

export function TextInput({ label, required, error, hint, id, className = '', ...props }: TextInputProps) {
  const inputId = id ?? idDesdeEtiqueta(label);
  return (
    <FieldWrapper label={label} required={required} error={error} hint={hint} htmlFor={inputId}>
      <input
        id={inputId}
        aria-invalid={!!error || undefined}
        {...props}
        className={controlClasses(error, `${props.readOnly ? 'bg-gray-50 text-gray-600' : ''} ${className}`)}
      />
    </FieldWrapper>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
}

export function Textarea({ label, required, error, hint, id, className = '', ...props }: TextareaProps) {
  const inputId = id ?? idDesdeEtiqueta(label);
  return (
    <FieldWrapper label={label} required={required} error={error} hint={hint} htmlFor={inputId}>
      <textarea
        id={inputId}
        rows={4}
        aria-invalid={!!error || undefined}
        {...props}
        className={controlClasses(error, `resize-y ${props.readOnly ? 'bg-gray-50 text-gray-600' : ''} ${className}`)}
      />
    </FieldWrapper>
  );
}

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  value: number | '';
  onChange: (v: number | '') => void;
}

export function NumberInput({ label, required, error, hint, value, onChange, id, className = '', ...props }: NumberInputProps) {
  const inputId = id ?? idDesdeEtiqueta(label);
  return (
    <FieldWrapper label={label} required={required} error={error} hint={hint} htmlFor={inputId}>
      <input
        id={inputId}
        type="number"
        min={0}
        inputMode="numeric"
        value={value === '' ? '' : value}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === '' ? '' : Number(v));
        }}
        aria-invalid={!!error || undefined}
        {...props}
        className={controlClasses(error, `num ${className}`)}
      />
    </FieldWrapper>
  );
}
