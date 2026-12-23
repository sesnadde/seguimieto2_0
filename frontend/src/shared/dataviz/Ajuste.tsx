import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Piezas para que una gráfica llene el alto disponible de su panel en los
 * tableros de una sola pantalla (variante `tablero:`). Fuera de esa variante
 * conservan un tamaño fijo y fluyen con la página.
 */

/** Alto observado de un elemento. */
function useAlto<T extends HTMLElement>(inicial: number) {
  const ref = useRef<T>(null);
  const [alto, setAlto] = useState(inicial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const h = Math.round(entry.contentRect.height);
      if (h > 0) setAlto(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, alto] as const;
}

/**
 * Entrega a `children` el alto disponible en píxeles. En el tablero de una
 * pantalla es el alto que sobra en el panel; fuera de él, `minimo`.
 */
export function LlenarAlto({ minimo = 240, children }: { minimo?: number; children: (alto: number) => ReactNode }) {
  const [ref, alto] = useAlto<HTMLDivElement>(minimo);
  return (
    <div className="relative tablero:min-h-0 tablero:flex-1">
      <div className="h-60 tablero:hidden" aria-hidden />
      <div ref={ref} className="absolute inset-0">
        {children(alto)}
      </div>
    </div>
  );
}

/**
 * Caja de proporción fija (mapas) que crece hasta llenar el alto disponible
 * sin desbordarlo: si falta ancho, se ajusta al ancho.
 */
export function CajaProporcional({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative w-full tablero:min-h-0 tablero:flex-1 ${className}`}>
      <div className="tablero:absolute tablero:inset-0 tablero:flex tablero:items-center tablero:justify-center">
        <div className="w-full tablero:flex tablero:aspect-[8/5] tablero:h-full tablero:w-auto tablero:max-w-full tablero:items-center">
          <div className="w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}
