import { useLayoutEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { FeatureCollection, Geometry } from 'geojson';

export interface PropsEstado {
  name: string;
  id: string;
}

export type GeoEstados = FeatureCollection<Geometry, PropsEstado>;

/** GeoJSON de entidades federativas (archivo estático compartido por todos los mapas). */
export function useGeoEstados() {
  return useQuery({
    queryKey: ['geo', 'estados'],
    queryFn: async (): Promise<GeoEstados> => {
      const r = await fetch('/geo/estados_mexico.json');
      if (!r.ok) throw new Error('No se pudo cargar el mapa de entidades.');
      return r.json();
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

/** Ancho observado de un elemento (para gráficas SVG responsivas). */
export function useAncho<T extends HTMLElement>(inicial = 640) {
  const ref = useRef<T>(null);
  const [ancho, setAncho] = useState(inicial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setAncho(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, ancho] as const;
}
