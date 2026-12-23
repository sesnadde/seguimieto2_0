import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { resolverEntidad, type Entidad } from '@/shared/data/entidades';
import { useGeoEstados } from './hooks';
import { colorClase, degradadoRampa, SIN_DATO, type EscalaClases } from './palette';
import { ChartTooltip } from './Tooltip';

const W = 960;
const H = 600;

interface MexicoMapProps {
  /** Valor por id de entidad; `null` o ausente = sin información. */
  valores: Record<string, number | null | undefined>;
  escala: EscalaClases;
  /** Entidad resaltada; el resto se atenúa. */
  seleccion?: string | null;
  onSelect?: (entidadId: string) => void;
  /** Contenido del tooltip para una entidad. */
  tooltip?: (entidad: Entidad, valor: number | null) => ReactNode;
  /** Texto accesible del valor (lectores de pantalla y teclado). */
  describirValor?: (valor: number | null) => string;
  titulo: string;
  /** Versión reducida sin interacción (tarjetas de la portada). */
  mini?: boolean;
  className?: string;
}

/**
 * Mapa coroplético de las 32 entidades.
 *  - Color por clases (≤ 5) de una rampa de un solo tono; "sin información"
 *    lleva además textura diagonal para no depender solo del color.
 *  - Cada entidad es enfocable con teclado (Tab) y se selecciona con Enter o
 *    Espacio; el foco muestra el mismo tooltip que el puntero.
 *  - Al seleccionar una entidad las demás se atenúan.
 */
export function MexicoMap({ valores, escala, seleccion, onSelect, tooltip, describirValor, titulo, mini = false, className = '' }: MexicoMapProps) {
  const { data: geo, isError } = useGeoEstados();
  const contRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number; w: number } | null>(null);
  const patronId = `sin-dato-${useId().replace(/:/g, '')}`;

  const formas = useMemo(() => {
    if (!geo) return [];
    const proyeccion = geoMercator().fitExtent(
      [
        [8, 8],
        [W - 8, H - 8],
      ],
      geo,
    );
    const path = geoPath(proyeccion);
    return geo.features
      .map((f) => {
        const entidad = resolverEntidad(f.properties.name);
        if (!entidad) return null;
        const [cx, cy] = path.centroid(f);
        return { entidad, d: path(f) ?? '', cx, cy };
      })
      .filter((x): x is { entidad: Entidad; d: string; cx: number; cy: number } => !!x);
  }, [geo]);

  if (isError) {
    return <p className="py-10 text-center text-sm text-gray-600">No se pudo cargar el mapa. Consulte la vista de tabla.</p>;
  }

  const posicionDesdeCentroide = (cx: number, cy: number) => {
    const rect = contRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0, w: W };
    return { x: (cx / W) * rect.width, y: (cy / H) * rect.height, w: rect.width };
  };

  const interactivo = !mini && !!onSelect;
  const hovered = hover ? formas.find((f) => f.entidad.id === hover.id) : undefined;

  return (
    <div ref={contRef} className={`relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="group" aria-label={titulo}>
        <defs>
          <pattern id={patronId} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
            <rect width="7" height="7" fill={SIN_DATO} />
            <line x1="0" y1="0" x2="0" y2="7" stroke="#b9b9be" strokeWidth="2" />
          </pattern>
        </defs>
        {!geo && <rect x="0" y="0" width={W} height={H} fill="transparent" />}
        {formas.map(({ entidad, d, cx, cy }) => {
          const valor = valores[entidad.id] ?? null;
          const fill = valor === null ? `url(#${patronId})` : colorClase(valor, escala);
          const atenuada = !!seleccion && seleccion !== entidad.id;
          const activa = seleccion === entidad.id || hover?.id === entidad.id;
          const etiqueta = `${entidad.nombre}: ${describirValor ? describirValor(valor) : valor ?? escala.sinDato}`;
          return (
            <path
              key={entidad.id}
              d={d}
              fill={fill}
              stroke="#ffffff"
              strokeWidth={activa ? 2.2 : mini ? 0.8 : 1}
              strokeLinejoin="round"
              opacity={atenuada && hover?.id !== entidad.id ? 0.32 : 1}
              className={`transition-opacity duration-200 ${interactivo ? 'cursor-pointer outline-none focus-visible:opacity-100' : ''}`}
              style={activa ? { filter: 'drop-shadow(0 1px 2px rgb(22 26 29 / 0.35))' } : undefined}
              tabIndex={interactivo ? 0 : undefined}
              role={interactivo ? 'button' : undefined}
              aria-label={interactivo ? etiqueta : undefined}
              aria-pressed={interactivo ? seleccion === entidad.id : undefined}
              onPointerMove={
                mini
                  ? undefined
                  : (e) => {
                      const rect = contRef.current!.getBoundingClientRect();
                      setHover({ id: entidad.id, x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width });
                    }
              }
              onPointerLeave={mini ? undefined : () => setHover(null)}
              onFocus={interactivo ? () => setHover({ id: entidad.id, ...posicionDesdeCentroide(cx, cy) }) : undefined}
              onBlur={interactivo ? () => setHover(null) : undefined}
              onClick={interactivo ? () => onSelect!(entidad.id) : undefined}
              onKeyDown={
                interactivo
                  ? (e: KeyboardEvent<SVGPathElement>) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect!(entidad.id);
                      }
                    }
                  : undefined
              }
            />
          );
        })}
      </svg>
      {!mini && hover && hovered && tooltip && (
        <ChartTooltip x={hover.x} y={hover.y} anchoContenedor={hover.w}>
          {tooltip(hovered.entidad, valores[hovered.entidad.id] ?? null)}
        </ChartTooltip>
      )}
    </div>
  );
}

/** Leyenda de clases del mapa, con la muestra de "sin información" texturizada. */
export function MapLegend({ escala, titulo, sinDato = true }: { escala: EscalaClases; titulo?: string; sinDato?: boolean }) {
  if (escala.continua) {
    const c = escala.continua;
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600" role="group" aria-label={titulo ?? 'Escala del mapa'}>
        {titulo && <span className="font-semibold text-gray-700">{titulo}</span>}
        <span className="num">{c.etiquetaMin}</span>
        <span className="h-2 w-40 rounded-full" style={{ background: degradadoRampa(c.paradas) }} aria-hidden />
        <span className="num">{c.etiquetaMax}</span>
        {sinDato && (
          <span className="ml-2 inline-flex items-center gap-1.5">
            <span className="hatch-none h-3 w-4 rounded-sm" aria-hidden />
            {escala.sinDato}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      {titulo && <p className="text-xs font-semibold text-gray-700">{titulo}</p>}
      <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-700">
        {escala.colores.map((c, i) => (
          <li key={c} className="flex items-center gap-1.5">
            <span className="h-3 w-5 rounded-sm" style={{ background: c }} aria-hidden />
            <span className="num">{escala.etiquetas[i]}</span>
          </li>
        ))}
        {sinDato && (
          <li className="flex items-center gap-1.5">
            <span className="hatch-none h-3 w-5 rounded-sm" aria-hidden />
            {escala.sinDato}
          </li>
        )}
      </ul>
    </div>
  );
}
