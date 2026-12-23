import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Clock, LogOut } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import type { UsuarioPlataforma } from '@/auth/types';
import { Loading } from '@/shared/ui/AsyncStates';
import { AppProvider, useApp } from './contexts/AppContext';
import { ToastContainer } from './components/ui/Toast';
import { Button } from './components/ui/Button';
import type { AppUser } from './types';

import { ReporterDashboard } from './pages/reporter/Dashboard';
import { CaptureForm } from './pages/reporter/CaptureForm';
import { ReviewSubmit } from './pages/reporter/ReviewSubmit';
import { Confirmation } from './pages/reporter/Confirmation';
import { NationalDashboard } from './pages/admin/NationalDashboard';
import { ReportDetail } from './pages/admin/ReportDetail';
import { PeriodManagement } from './pages/admin/PeriodManagement';
import { StructureEditor } from './pages/admin/StructureEditor';

/**
 * Módulo de captura SEAS dentro de la plataforma (origen: npuc1/tablero-seas).
 *
 * Se conservan íntegros su estado (AppContext: autoguardado, concurrencia
 * optimista, cierre por inactividad), sus páginas y su lógica. Cambia solo la
 * frontera con el exterior:
 *  - La sesión la da la plataforma; `PuenteSesion` sustituye a AuthSync (Auth0)
 *    y traduce el usuario de la plataforma al AppUser del módulo.
 *  - Las rutas viven bajo /captura/seas/.
 *  - El inicio de sesión propio (Login) lo reemplaza /acceso.
 */

function aAppUser(u: UsuarioPlataforma): AppUser | null {
  if (u.rol === 'admin') return { role: 'admin', nombre: u.nombre, correo: u.correo };
  if (!u.entidadId) return null;
  return { role: 'reporter', estadoId: u.entidadId, nombre: u.nombre, correo: u.correo };
}

/**
 * Puente plataforma ↔ AppContext (equivalente a AuthSync):
 *  - deriva el AppUser una vez por identidad;
 *  - si el módulo limpia el usuario (inactividad o «Cerrar sesión ahora»),
 *    cierra la sesión de la plataforma;
 *  - no muestra el módulo hasta que el usuario esté listo.
 */
function PuenteSesion({ children }: { children: ReactNode }) {
  const { usuario, cerrarSesion } = useAuth();
  const { user: appUser, setUser } = useApp();
  const sincronizado = useRef<string | null>(null);
  const tuvoUsuario = useRef(false);
  const mapeado = useMemo(() => (usuario ? aAppUser(usuario) : null), [usuario]);

  useEffect(() => {
    if (!usuario || !mapeado || sincronizado.current === usuario.id) return;
    sincronizado.current = usuario.id;
    setUser(mapeado);
  }, [usuario, mapeado, setUser]);

  useEffect(() => {
    if (appUser) {
      tuvoUsuario.current = true;
      return;
    }
    if (tuvoUsuario.current) {
      tuvoUsuario.current = false;
      sincronizado.current = null;
      cerrarSesion();
    }
  }, [appUser, cerrarSesion]);

  if (usuario && !mapeado) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-center">
        <p className="max-w-sm text-sm text-gray-700">
          Su cuenta de enlace no tiene una entidad federativa asignada. Contacte a la administración de la plataforma.
        </p>
      </div>
    );
  }
  if (!appUser) return <Loading label="Preparando la captura…" />;
  return <>{children}</>;
}

function ProtectedRoute({ role, children }: { role?: 'reporter' | 'admin'; children: ReactNode }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/captura/seas" replace />;
  if (role && user.role !== role) return <Navigate to="/captura/seas" replace />;
  return <>{children}</>;
}

function SessionWarningModal() {
  const { sessionWarning, sessionCountdown, continueSession, setUser } = useApp();
  if (!sessionWarning) return null;

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const progress = sessionCountdown / 60;
  const dashoffset = circumference * (1 - progress);
  const urgent = sessionCountdown <= 15;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="sesion-titulo">
      <div className="absolute inset-0 bg-tinta/50 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm animate-fade-in rounded-2xl bg-white p-8 text-center shadow-raised">
        <div className="mb-5 flex items-center justify-center">
          <svg width="64" height="64" className="-rotate-90" aria-hidden>
            <circle cx="32" cy="32" r={radius} fill="none" stroke="#e2e2e5" strokeWidth="4" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={urgent ? '#b91c1c' : '#9b2247'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              className="transition-all duration-1000"
            />
          </svg>
          <span className={`absolute text-xl font-bold tabular-nums ${urgent ? 'text-red-700' : 'text-vino-900'}`}>{sessionCountdown}</span>
        </div>

        <div className="mb-1 flex items-center justify-center gap-2 text-gray-600">
          <Clock size={15} aria-hidden />
          <span className="text-sm font-medium">Sesión por expirar</span>
        </div>
        <h3 id="sesion-titulo" className="mb-2 text-lg font-semibold text-gray-900">
          ¿Continúa trabajando?
        </h3>
        <p className="mb-6 text-sm text-gray-600">
          No se detectó actividad durante 30 minutos. Su sesión se cerrará en{' '}
          <span className={`font-semibold ${urgent ? 'text-red-700' : 'text-gray-800'}`}>
            {sessionCountdown} {sessionCountdown === 1 ? 'segundo' : 'segundos'}
          </span>{' '}
          por seguridad.
        </p>

        <div className="flex flex-col gap-2">
          <Button variant="primary" size="lg" onClick={continueSession} className="w-full">
            Continuar sesión
          </Button>
          <Button variant="tertiary" size="sm" icon={<LogOut size={14} />} onClick={() => setUser(null)} className="w-full text-gray-600 hover:text-gray-800">
            Cerrar sesión ahora
          </Button>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <>
      <Routes>
        <Route index element={<Navigate to={user?.role === 'admin' ? 'admin/tablero' : 'reporter/tablero'} replace />} />

        <Route path="reporter/tablero" element={<ProtectedRoute role="reporter"><ReporterDashboard /></ProtectedRoute>} />
        <Route path="reporter/captura" element={<ProtectedRoute role="reporter"><CaptureForm /></ProtectedRoute>} />
        <Route path="reporter/revision" element={<ProtectedRoute role="reporter"><ReviewSubmit /></ProtectedRoute>} />
        <Route path="reporter/confirmacion" element={<ProtectedRoute role="reporter"><Confirmation /></ProtectedRoute>} />

        <Route path="admin/tablero" element={<ProtectedRoute role="admin"><NationalDashboard /></ProtectedRoute>} />
        <Route path="admin/reporte/:estadoId/:periodoId" element={<ProtectedRoute role="admin"><ReportDetail /></ProtectedRoute>} />
        <Route path="admin/periodos" element={<ProtectedRoute role="admin"><PeriodManagement /></ProtectedRoute>} />
        <Route path="admin/estructura" element={<ProtectedRoute role="admin"><StructureEditor /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/captura/seas" replace />} />
      </Routes>
      <ToastContainer />
      <SessionWarningModal />
    </>
  );
}

export default function SeasCapturaApp() {
  return (
    <AppProvider>
      <PuenteSesion>
        <AppRoutes />
      </PuenteSesion>
    </AppProvider>
  );
}
