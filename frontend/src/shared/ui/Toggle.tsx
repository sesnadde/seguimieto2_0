import { ChoiceGroup } from './ChoiceGroup';

interface ToggleProps {
  label: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

const SI_NO = [
  { value: true, label: 'Sí' },
  { value: false, label: 'No', negativa: true },
];

/** Pregunta Sí / No (API de la captura SEAS sobre el `ChoiceGroup` común). */
export function Toggle({ label, value, onChange, required, error, hint, disabled }: ToggleProps) {
  return (
    <ChoiceGroup<boolean>
      label={label}
      value={value}
      onChange={onChange}
      choices={SI_NO}
      required={required}
      error={error}
      hint={hint}
      disabled={disabled}
      sinIndicadorOpcional
    />
  );
}
