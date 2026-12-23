import { Suspense, useEffect, type ReactNode } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router-dom';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { Loading } from '@/shared/ui/AsyncStates';

/** Lleva la vista al inicio en cada cambio de ruta (salvo anclas). */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

/**
 * Franja de aviso que una ruta puede colocar sobre la cabecera mediante
 * `handle: { aviso: <Componente /> }` (hoy, solo la portada).
 */
function AvisoDeRuta() {
  const aviso = useMatches()
    .map((m) => (m.handle as { aviso?: ReactNode } | undefined)?.aviso)
    .find(Boolean);
  return aviso ? <Suspense fallback={null}>{aviso}</Suspense> : null;
}

/** Portal público: cabecera, contenido y pie institucional. */
export function PortalLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <AvisoDeRuta />
      <SiteHeader />
      <main id="contenido" className="flex flex-1 flex-col">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

/**
 * Espacio de trabajo (herramientas de captura): cabecera compacta y área de
 * contenido de altura fija con su propio desplazamiento, para formularios con
 * barra lateral y barra de acciones fija.
 */
export function WorkspaceLayout() {
  return (
    <div className="flex h-dvh flex-col bg-gray-50">
      <ScrollToTop />
      <SiteHeader compact />
      <main id="contenido" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
