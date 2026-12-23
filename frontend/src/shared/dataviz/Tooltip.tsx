import type { ReactNode } from 'react';

/**
 * Información emergente de las gráficas. Se posiciona dentro del contenedor
 * relativo de la gráfica y se voltea hacia la izquierda cerca del borde
 * derecho. Complementa, nunca sustituye: todo valor está también en la tabla.
 */
export function ChartTooltip({ x, y, anchoContenedor, children }: { x: number; y: number; anchoContenedor: number; children: ReactNode }) {
  const izquierda = x > anchoContenedor * 0.62;
  return (
    <div
      className="pointer-events-none absolute z-20 w-max max-w-[16rem] rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 shadow-raised"
      style={{
        left: x,
        top: y,
        transform: `translate(${izquierda ? 'calc(-100% - 14px)' : '14px'}, -50%)`,
      }}
      role="tooltip"
    >
      {children}
    </div>
  );
}

/** Fila de valor en un tooltip: el valor manda, la etiqueta acompaña. */
export function TooltipValor({ valor, etiqueta, color }: { valor: ReactNode; etiqueta: ReactNode; color?: string }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {color && <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: color }} aria-hidden />}
      <span className="num text-sm font-bold text-gray-900">{valor}</span>
      <span className="text-gray-600">{etiqueta}</span>
    </div>
  );
}
