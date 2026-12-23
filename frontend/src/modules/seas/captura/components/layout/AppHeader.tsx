import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { SampleDataPill } from '@/shared/ui/SampleDataNotice';
import { useApp } from '../../contexts/AppContext';
import { getEstado } from '../../data/estados';

interface AppHeaderProps {
  compact?: boolean;
}

function formatRelative(date: Date | null): string {
  if (!date) return '';
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 10) return 'hace unos segundos';
  if (diff < 60) return `hace ${diff} s`;
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}

const ADMIN_NAV = [
  { to: '/captura/seas/admin/tablero', label: 'Tablero nacional' },
  { to: '/captura/seas/admin/periodos', label: 'Períodos' },
  { to: '/captura/seas/admin/estructura', label: 'Estructura' },
];

/**
 * Barra del módulo de captura SEAS. En el aplicativo original era la cabecera
 * oscura con logotipo y botón «Salir»; dentro de la plataforma la identidad y
 * la sesión viven en la cabecera común, y esta barra conserva lo propio del
 * módulo: navegación de administración, indicador de guardado y entidad.
 */
export function AppHeader({ compact }: AppHeaderProps) {
  const { user, lastSaved, autoSaveLabel } = useApp();
  const estado = user?.estadoId ? getEstado(user.estadoId) : null;

  return (
    <div className={`flex shrink-0 items-center gap-4 border-b border-gray-200 bg-white px-4 md:px-6 ${compact ? 'h-12' : 'h-14'}`}>
      <Link to="/captura" className="hidden items-center gap-1 text-xs font-semibold text-gray-600 hover:text-vino-800 sm:inline-flex" title="Volver a las herramientas de captura">
        <ArrowLeft size={14} aria-hidden />
        Captura
      </Link>
      <span className="hidden h-5 w-px bg-gray-200 sm:block" aria-hidden />
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold text-gray-900">Informe trimestral · Sistemas Estatales Anticorrupción</p>
        {!compact && <p className="truncate text-xs text-gray-600">{estado ? estado.nombre : 'Administración SESNA'}</p>}
      </div>

      {user?.role === 'admin' && (
        <nav className="ml-2 hidden items-center gap-1 md:flex" aria-label="Administración de la captura">
          {ADMIN_NAV.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${isActive ? 'bg-vino-50 text-vino-800' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}

      <div className="flex-1" />
      <SampleDataPill />

      {autoSaveLabel && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-verde-700" role="status">
          <CheckCircle2 size={13} aria-hidden />
          {autoSaveLabel}
        </div>
      )}
      {lastSaved && !autoSaveLabel && (
        <div className="hidden items-center gap-1.5 text-xs text-gray-600 md:flex">
          <Clock size={12} aria-hidden />
          Guardado {formatRelative(lastSaved)}
        </div>
      )}

      {user && (
        <span className="hidden text-xs font-semibold text-gray-700 lg:inline">{estado ? estado.abrev : 'Administrador'}</span>
      )}
    </div>
  );
}
