import { useEffect, useState, type RefObject } from 'react';

const CONSULTA_REDUCIDO = '(prefers-reduced-motion: reduce)';

/** Preferencia del sistema por reducir el movimiento (animaciones de la portada). */
export function usePrefiereMovimientoReducido(): boolean {
  const [reducido, setReducido] = useState(() => typeof window !== 'undefined' && window.matchMedia(CONSULTA_REDUCIDO).matches);
  useEffect(() => {
    const m = window.matchMedia(CONSULTA_REDUCIDO);
    const cambiar = () => setReducido(m.matches);
    m.addEventListener('change', cambiar);
    return () => m.removeEventListener('change', cambiar);
  }, []);
  return reducido;
}

/**
 * Indica si el elemento está en pantalla. Con `unaVez`, queda en `true` tras la
 * primera aparición (contadores); sin él, sigue la visibilidad (animaciones en
 * bucle que se pausan fuera de pantalla).
 */
export function useEnVista<T extends Element>(ref: RefObject<T | null>, { unaVez = false, margen = '0px 0px -10% 0px' } = {}): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entrada]) => {
        setVisible(entrada.isIntersecting);
        if (entrada.isIntersecting && unaVez) obs.disconnect();
      },
      { rootMargin: margen },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, unaVez, margen]);
  return visible;
}
