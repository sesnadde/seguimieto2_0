import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RequireAccess } from '@/auth/RequireAccess';
import { PortalLayout, WorkspaceLayout } from '@/shared/layout/Layouts';
import NotFoundPage, { RouteError } from '@/pages/NotFoundPage';

/*
 * Mapa de rutas de la plataforma.
 *
 *   Portal (cabecera + pie)                      Acceso
 *   /                                 Portada      público
 *   /resultados                       Concentrador público
 *   /resultados/seas                  Tablero SEAS público
 *   /resultados/codigos-etica         Tablero CE   público
 *   /sesiones                         Sesiones     público
 *   /captura                          Concentrador visible (las herramientas requieren sesión)
 *   /documentos                       Repositorio  restringido · permiso «documentos»
 *   /acceso                           Inicio de sesión (demostración)
 *
 *   Espacio de trabajo (cabecera compacta, sin pie)
 *   /captura/seas/*                   Captura SEAS restringido · «captura:seas»
 *   /captura/codigos-etica[/...]      Captura CE   restringido · «captura:codigos-etica»
 *
 * Cada página se carga bajo demanda; los layouts envuelven el contenido en
 * <Suspense>. Para agregar un instrumento: registrar aquí sus rutas y su ficha
 * en `app/instrumentos.ts`.
 */

const HomePage = lazy(() => import('@/pages/HomePage'));
const AvisoPortada = lazy(() => import('@/pages/inicio/AvisoPortada'));
const ResultadosHubPage = lazy(() => import('@/pages/ResultadosHubPage'));
const CapturaHubPage = lazy(() => import('@/pages/CapturaHubPage'));
const AccesoPage = lazy(() => import('@/pages/AccesoPage'));

const ResultadosSeasPage = lazy(() => import('@/modules/seas/resultados/ResultadosSeasPage'));
const ResultadosCodigosPage = lazy(() => import('@/modules/codigos-etica/resultados/ResultadosCodigosPage'));
const SesionesPage = lazy(() => import('@/modules/sesiones/SesionesPage'));
const DocumentosPage = lazy(() => import('@/modules/documentos/DocumentosPage'));

const SeasCapturaApp = lazy(() => import('@/modules/seas/captura/SeasCapturaApp'));
const CapturaCodigosLayout = lazy(() => import('@/modules/codigos-etica/captura/CapturaCodigosLayout'));
const InicioCodigosPage = lazy(() => import('@/modules/codigos-etica/captura/InicioCodigosPage'));
const ValidarInstitucionesPage = lazy(() => import('@/modules/codigos-etica/captura/ValidarInstitucionesPage'));
const ValidarCodigosPage = lazy(() => import('@/modules/codigos-etica/captura/ValidarCodigosPage'));

export const router = createBrowserRouter([
  {
    element: <PortalLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage />, handle: { aviso: <AvisoPortada /> } },
      { path: 'resultados', element: <ResultadosHubPage /> },
      { path: 'resultados/seas', element: <ResultadosSeasPage /> },
      { path: 'resultados/codigos-etica', element: <ResultadosCodigosPage /> },
      { path: 'sesiones', element: <SesionesPage /> },
      { path: 'captura', element: <CapturaHubPage /> },
      {
        path: 'documentos',
        element: (
          <RequireAccess permiso="documentos" titulo="Documentos">
            <DocumentosPage />
          </RequireAccess>
        ),
      },
      { path: 'acceso', element: <AccesoPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <WorkspaceLayout />,
    errorElement: <RouteError />,
    children: [
      {
        path: 'captura/seas/*',
        element: (
          <RequireAccess permiso="captura:seas" titulo="Captura SEAS">
            <SeasCapturaApp />
          </RequireAccess>
        ),
      },
      {
        path: 'captura/codigos-etica',
        element: (
          <RequireAccess permiso="captura:codigos-etica" titulo="Captura de códigos de ética">
            <CapturaCodigosLayout />
          </RequireAccess>
        ),
        children: [
          { index: true, element: <InicioCodigosPage /> },
          { path: 'instituciones', element: <ValidarInstitucionesPage /> },
          { path: 'codigos', element: <ValidarCodigosPage /> },
        ],
      },
    ],
  },
]);
