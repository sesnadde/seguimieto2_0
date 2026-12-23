/**
 * Paleta de visualización de la plataforma.
 *
 * Validada con el verificador de la guía DataViz (scripts/validate_palette.js)
 * sobre superficie blanca:
 *  - Categórica (orden fijo): vino · verde · ocre → pasa banda de luminosidad,
 *    croma, separación para daltonismo (ΔE ≥ 8), piso de visión normal y contraste.
 *  - Secuencial de 5 clases (vino claro → oscuro) → monótona, ΔL ≥ 0.06 por paso,
 *    extremo claro ≥ 2:1 contra blanco, un solo tono.
 *
 * Los colores institucionales "verde #1e5b4f" y "ocre #a57f2c" no pasan como
 * series (croma o luminosidad fuera de banda); por eso las series usan pasos
 * vecinos de sus rampas. Los institucionales se conservan para interfaz.
 */
export const SERIES = {
  s1: '#9b2247',
  s2: '#1f8a70',
  s3: '#b8862b',
  contexto: '#cbcbcf',
} as const;

const SECUENCIAL_5 = ['#dca0b1', '#c87389', '#b14966', '#8f1f42', '#5a1030'] as const;
export const SIN_DATO = '#e2e2e5';

export const TEXTO = {
  primario: '#161a1d',
  secundario: '#5b5c60',
  eje: '#76767a',
  reticula: '#efeff1',
  superficie: '#ffffff',
} as const;

/** Escala de clases: cada clase cubre (cortes[i-1], cortes[i]]. */
export interface EscalaClases {
  cortes: number[];
  colores: readonly string[];
  etiquetas: string[];
  /** Texto de la leyenda para valores nulos. */
  sinDato: string;
  /**
   * Rampa continua opcional: si existe, el color se interpola entre sus
   * paradas (posición 0–1) en lugar de tomarse por clase.
   */
  continua?: {
    paradas: ReadonlyArray<readonly [number, string]>;
    min: number;
    max: number;
    etiquetaMin: string;
    etiquetaMax: string;
  };
}

function hexARgb(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Color de una rampa continua en t (0–1), con interpolación lineal en RGB. */
function colorEnRampa(t: number, paradas: ReadonlyArray<readonly [number, string]>): string {
  const x = Math.max(0, Math.min(1, t));
  for (let i = 1; i < paradas.length; i++) {
    const [fin, colorFin] = paradas[i];
    if (x <= fin) {
      const [inicio, colorInicio] = paradas[i - 1];
      const f = fin === inicio ? 0 : (x - inicio) / (fin - inicio);
      const a = hexARgb(colorInicio);
      const b = hexARgb(colorFin);
      return `#${[0, 1, 2].map((c) => Math.round(a[c] + (b[c] - a[c]) * f).toString(16).padStart(2, '0')).join('')}`;
    }
  }
  return paradas[paradas.length - 1][1];
}

/** Degradado CSS de una rampa continua (leyendas). */
export function degradadoRampa(paradas: ReadonlyArray<readonly [number, string]>): string {
  return `linear-gradient(90deg, ${paradas.map(([p, c]) => `${c} ${Math.round(p * 100)}%`).join(', ')})`;
}

/**
 * Escala porcentual de cinco clases. Coincide con los rangos oficiales de los
 * niveles de consolidación N0–N4 (0 %, 1–25 %, 26–50 %, 51–75 %, 76–100 %), de
 * modo que los mapas de distintos instrumentos se leen con la misma regla.
 */
export const ESCALA_PORCENTAJE: EscalaClases = {
  cortes: [0, 25, 50, 75, 100],
  colores: SECUENCIAL_5,
  etiquetas: ['0%', '1–25%', '26–50%', '51–75%', '76–100%'],
  sinDato: 'Sin información',
};

export function indiceClase(valor: number, escala: EscalaClases): number {
  for (let i = 0; i < escala.cortes.length; i++) {
    if (valor <= escala.cortes[i] + 1e-9) return i;
  }
  return escala.cortes.length - 1;
}

export function colorClase(valor: number | null | undefined, escala: EscalaClases): string {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return SIN_DATO;
  if (escala.continua) {
    const { paradas, min, max } = escala.continua;
    return colorEnRampa((valor - min) / (max - min || 1), paradas);
  }
  return escala.colores[indiceClase(valor, escala)];
}

/**
 * Escala del tablero SESEA, igual que la del tablero original: rampa continua
 * crema → beige institucional → vino → vino oscuro. Los colores por clase
 * (niveles N0–N4) se toman de la misma rampa: 0 % para N0 y el centro de su
 * rango para N1–N4.
 */
const RAMPA_SESEA = [
  [0, '#f7f0e2'],
  [0.35, '#e6d194'],
  [0.7, '#9b2247'],
  [1, '#611232'],
] as const;

export const ESCALA_SESEA: EscalaClases = {
  cortes: [0, 25, 50, 75, 100],
  colores: [0, 0.13, 0.38, 0.63, 0.88].map((t) => colorEnRampa(t, RAMPA_SESEA)),
  etiquetas: ['0%', '1–25%', '26–50%', '51–75%', '76–100%'],
  sinDato: 'Sin información',
  continua: { paradas: RAMPA_SESEA, min: 0, max: 100, etiquetaMin: 'Bajo 0%', etiquetaMax: '100% Alto' },
};

/** Color de texto legible sobre un relleno (blanco o tinta según luminancia). */
export function textoSobre(hex: string): string {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.35 ? TEXTO.primario : '#ffffff';
}
