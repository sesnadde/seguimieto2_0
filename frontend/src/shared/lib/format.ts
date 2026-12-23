/** Formato numérico y de fechas común a todos los módulos (es-MX). */

const SD = 's/d';

export function formatoNumero(valor: number | null | undefined, decimales = 0, sufijo = ''): string {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return SD;
  const texto = valor.toLocaleString('es-MX', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
  return `${texto}${sufijo}`;
}

export function formatoPorcentaje(valor: number | null | undefined, decimales = 1): string {
  return formatoNumero(valor, decimales, '%');
}

export function textoTrimestre(numero: number): string {
  return `${Math.trunc(numero)}.º trimestre`;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** 'YYYY-MM-DD' → '12 de octubre de 2018'. Lee la fecha como calendario (sin zona horaria). */
export function fechaLarga(iso: string | null | undefined): string {
  if (!iso) return SD;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]} de ${m[1]}`;
}

/** 'YYYY-MM-DD' → '12/10/2018'. */
export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return SD;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}
