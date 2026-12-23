import { useMemo, useState } from 'react';
import { useAncho } from './hooks';
import { SERIES, TEXTO } from './palette';
import { ChartTooltip, TooltipValor } from './Tooltip';

/* ════════════════════════════════════════════════════════════════════════
   Barras horizontales (una serie, un solo color; categorías nominales)
   ════════════════════════════════════════════════════════════════════════ */

export interface BarDatum {
  id: string;
  label: string;
  value: number;
  /** Texto del valor (si difiere del número). */
  display?: string;
  /** Detalle para el tooltip / título nativo. */
  detalle?: string;
  /** Resalta la barra (énfasis: una barra destacada, el resto en contexto). */
  destacada?: boolean;
}

/**
 * Lista de barras horizontales: etiqueta, barra (≤ 24 px, extremo redondeado,
 * base recta) y un solo número al final. Si `max` no se da, la escala es el
 * mayor valor. Con `enfasis`, las barras no destacadas van en gris de contexto.
 */
export function BarList({
  data,
  max,
  color = SERIES.s1,
  enfasis = false,
  formato = (v: number) => v.toLocaleString('es-MX'),
  anchoEtiqueta = '11rem',
  densa = false,
  ariaLabel,
}: {
  data: BarDatum[];
  max?: number;
  color?: string;
  enfasis?: boolean;
  formato?: (v: number) => string;
  anchoEtiqueta?: string;
  /** Filas más juntas y texto menor (tableros de una sola pantalla). */
  densa?: boolean;
  ariaLabel: string;
}) {
  const tope = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={`flex flex-col ${densa ? 'gap-1.5' : 'gap-2'}`} aria-label={ariaLabel}>
      {data.map((d) => {
        const pct = tope > 0 ? Math.max(0, Math.min(100, (d.value / tope) * 100)) : 0;
        const fill = enfasis && !d.destacada ? SERIES.contexto : color;
        return (
          <li key={d.id} className={`grid items-center gap-3 ${densa ? 'text-xs' : 'text-sm'}`} style={{ gridTemplateColumns: `minmax(0, ${anchoEtiqueta}) 1fr auto` }} title={d.detalle}>
            <span className={`truncate ${d.destacada ? 'font-bold text-gray-900' : 'text-gray-700'}`}>{d.label}</span>
            <span className={`relative overflow-hidden ${densa ? 'h-3' : 'h-3.5'}`} aria-hidden>
              <span className="absolute inset-y-0 left-0 rounded-r" style={{ width: `${pct}%`, background: fill, minWidth: d.value > 0 ? 3 : 0 }} />
            </span>
            <span className="num min-w-[3rem] text-right font-semibold text-gray-900">{d.display ?? formato(d.value)}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   Línea / área en el tiempo (una serie) con retícula, cruz y tooltip
   ════════════════════════════════════════════════════════════════════════ */

export interface Punto {
  x: string;
  y: number;
}

function ticksLimpios(max: number, n = 4): number[] {
  if (max <= 0) return [0, 1];
  const paso0 = max / n;
  const mag = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= paso0) ?? paso0;
  const tope = Math.ceil(max / paso) * paso;
  const out: number[] = [];
  for (let v = 0; v <= tope + 1e-9; v += paso) out.push(Math.round(v * 100) / 100);
  return out;
}

export function AreaLineChart({
  data,
  color = SERIES.s1,
  alto = 260,
  etiquetaSerie,
  formato = (v: number) => v.toLocaleString('es-MX'),
  ariaLabel,
}: {
  data: Punto[];
  color?: string;
  alto?: number;
  etiquetaSerie: string;
  formato?: (v: number) => string;
  ariaLabel: string;
}) {
  const [ref, ancho] = useAncho<HTMLDivElement>();
  const [activo, setActivo] = useState<number | null>(null);
  const m = { top: 16, right: 56, bottom: 30, left: 44 };
  const w = Math.max(240, ancho);
  const iw = w - m.left - m.right;
  const ih = alto - m.top - m.bottom;

  const { ticks, xs, ys, linea, area } = useMemo(() => {
    const maxY = Math.max(0, ...data.map((d) => d.y));
    const ticks = ticksLimpios(maxY);
    const tope = ticks[ticks.length - 1] || 1;
    const xs = data.map((_, i) => m.left + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw));
    const ys = data.map((d) => m.top + ih - (d.y / tope) * ih);
    const linea = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${ys[i]}`).join('');
    const area = data.length ? `${linea}L${xs[xs.length - 1]},${m.top + ih}L${xs[0]},${m.top + ih}Z` : '';
    return { ticks, xs, ys, linea, area };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, iw, ih]);
  const tope = ticks[ticks.length - 1] || 1;

  const masCercano = (px: number) => {
    let mejor = 0;
    xs.forEach((x, i) => {
      if (Math.abs(x - px) < Math.abs(xs[mejor] - px)) mejor = i;
    });
    return mejor;
  };

  const ultimo = data.length - 1;
  return (
    <div ref={ref} className="relative w-full">
      <svg
        width={w}
        height={alto}
        viewBox={`0 0 ${w} ${alto}`}
        role="img"
        aria-label={ariaLabel}
        className="block max-w-full touch-pan-y"
        onPointerMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          setActivo(masCercano(e.clientX - rect.left));
        }}
        onPointerLeave={() => setActivo(null)}
      >
        {ticks.map((t) => {
          const y = m.top + ih - (t / tope) * ih;
          return (
            <g key={t}>
              <line x1={m.left} x2={m.left + iw} y1={y} y2={y} stroke={TEXTO.reticula} strokeWidth={1} />
              <text x={m.left - 8} y={y} dy="0.32em" textAnchor="end" fontSize={11} fill={TEXTO.eje} className="num">
                {formato(t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => (
          <text key={d.x} x={xs[i]} y={alto - 8} textAnchor="middle" fontSize={11} fill={TEXTO.eje} className="num">
            {d.x}
          </text>
        ))}
        <path d={area} fill={color} opacity={0.1} />
        <path d={linea} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {activo !== null && <line x1={xs[activo]} x2={xs[activo]} y1={m.top} y2={m.top + ih} stroke={TEXTO.eje} strokeWidth={1} />}
        {data.map((d, i) => (
          <circle key={d.x} cx={xs[i]} cy={ys[i]} r={activo === i || i === ultimo ? 5 : 0} fill={color} stroke="#fff" strokeWidth={2} />
        ))}
        {ultimo >= 0 && (
          <text x={xs[ultimo] + 10} y={ys[ultimo]} dy="0.32em" fontSize={13} fontWeight={700} fill={TEXTO.primario} className="num">
            {formato(data[ultimo].y)}
          </text>
        )}
        {/* Objetivos de foco por punto: el teclado recorre los mismos valores que el puntero. */}
        {data.map((d, i) => (
          <rect
            key={`f-${d.x}`}
            x={xs[i] - 12}
            y={m.top}
            width={24}
            height={ih}
            fill="transparent"
            tabIndex={0}
            aria-label={`${d.x}: ${formato(d.y)} ${etiquetaSerie}`}
            onFocus={() => setActivo(i)}
            onBlur={() => setActivo(null)}
            className="outline-none"
          />
        ))}
      </svg>
      {activo !== null && data[activo] && (
        <ChartTooltip x={xs[activo]} y={ys[activo]} anchoContenedor={w}>
          <p className="mb-1 font-semibold text-gray-800">{data[activo].x}</p>
          <TooltipValor valor={formato(data[activo].y)} etiqueta={etiquetaSerie} color={color} />
        </ChartTooltip>
      )}
    </div>
  );
}
