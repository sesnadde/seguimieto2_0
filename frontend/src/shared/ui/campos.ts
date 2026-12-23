/** Utilidades compartidas por los controles de formulario. */
export function controlClasses(error?: string, extra = ''): string {
  return `input-base ${error ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20' : ''} ${extra}`;
}

export function idDesdeEtiqueta(label: string): string {
  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60);
}
