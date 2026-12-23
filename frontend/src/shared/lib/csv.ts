/**
 * Generación y descarga de CSV en el navegador. Formato común a todos los
 * módulos: UTF-8 con BOM (Excel abre bien acentos y ñ) y cada campo entre
 * comillas dobles con las comillas internas duplicadas.
 */

export type CsvValor = string | number | boolean | null | undefined;

function campo(v: CsvValor): string {
  if (v === null || v === undefined) return '""';
  return `"${String(v).replace(/"/g, '""')}"`;
}

export function construirCsv(encabezados: string[], filas: CsvValor[][]): string {
  const lineas = [encabezados.map(campo).join(','), ...filas.map((f) => f.map(campo).join(','))];
  return '\uFEFF' + lineas.join('\n');
}

export function descargarArchivo(contenido: BlobPart, nombre: string, tipo = 'text/csv;charset=utf-8;'): void {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Variante compatible con la descarga de la base del tablero SESEA original:
 * comillas solo cuando el valor las necesita y fin de línea CRLF. Se conserva
 * para que los archivos descargados desde la plataforma sean idénticos a los
 * que ya utilizan las personas usuarias.
 */
export function objetosACsvCompacto<T extends Record<string, unknown>>(filas: T[]): string {
  if (!filas.length) return '\uFEFF';
  const columnas = Object.keys(filas[0]);
  const celda = (valor: unknown): string => {
    if (valor === null || valor === undefined) return '';
    const texto = typeof valor === 'object' ? JSON.stringify(valor) : String(valor);
    return /[",\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  };
  const lineas = [columnas.join(','), ...filas.map((f) => columnas.map((c) => celda(f[c])).join(','))];
  return '\uFEFF' + lineas.join('\r\n');
}
