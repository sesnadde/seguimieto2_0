import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Lock, LogIn, LogOut, Menu, UserRound, X } from 'lucide-react';
import { APARTADOS } from '@/app/navegacion';
import { useAuth } from '@/auth/useAuth';
import { entidadPorId } from '@/shared/data/entidades';
import { SITE } from '@/config/site';

function Marca({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-offset-4" aria-label={`${SITE.nombre}, ir al inicio`}>
      <img src={SITE.logo.color} alt={SITE.logo.alt} width={720} height={238} className={`w-auto ${compact ? 'h-8' : 'h-9 sm:h-10'}`} />
    </Link>
  );
}

function enlaceClases({ isActive }: { isActive: boolean }) {
  return `relative inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'text-vino-800' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
  }`;
}

function SesionMenu() {
  const { usuario, cerrarSesion } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!abierto) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setAbierto(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [abierto]);

  if (!usuario) {
    const next = location.pathname === '/acceso' ? '' : `?next=${encodeURIComponent(location.pathname + location.search)}`;
    return (
      <Link
        to={`/acceso${next}`}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-800 transition-colors hover:border-vino-700 hover:text-vino-800"
      >
        <LogIn size={16} aria-hidden />
        <span>Iniciar sesión</span>
      </Link>
    );
  }

  const entidad = entidadPorId(usuario.entidadId);
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 py-1.5 pl-1.5 pr-2.5 text-sm font-semibold text-gray-800 hover:border-gray-300"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-vino-50 text-vino-800">
          <UserRound size={16} aria-hidden />
        </span>
        <span className="hidden max-w-[10rem] truncate md:inline">{usuario.rol === 'admin' ? 'Administración' : entidad?.nombre ?? 'Enlace'}</span>
        <ChevronDown size={14} aria-hidden />
      </button>
      {abierto && (
        <div role="menu" className="absolute right-0 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-raised animate-fade-in">
          <div className="px-3 py-2">
            <p className="text-sm font-bold text-gray-900">{usuario.nombre}</p>
            <p className="text-xs text-gray-600">{usuario.correo}</p>
            {usuario.demo && <p className="mt-2 rounded-md bg-ocre-50 px-2 py-1 text-xs text-ocre-900">Sesión de demostración: sin verificación de identidad.</p>}
          </div>
          <div className="my-1 border-t border-gray-100" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setAbierto(false);
              cerrarSesion();
              navigate('/');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            <LogOut size={16} aria-hidden />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  const location = useLocation();
  // El menú móvil se recuerda abierto para la ruta en que se abrió: al navegar
  // queda cerrado sin necesidad de un efecto.
  const [menuAbiertoEn, setMenuAbiertoEn] = useState<string | null>(null);
  const menuMovil = menuAbiertoEn === location.pathname;


  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-vino-700 focus:px-4 focus:py-2 focus:text-white">
        Saltar al contenido
      </a>
      <div className={`flex items-center gap-4 ${compact ? 'h-14 px-4 lg:px-6' : 'portal-container h-[var(--header-h)]'}`}>
        <Marca compact={compact} />

        <nav aria-label="Principal" className="ml-auto hidden items-center gap-0.5 lg:flex">
          <NavLink to="/" end className={enlaceClases}>
            Inicio
          </NavLink>
          {APARTADOS.map((a) => (
            <NavLink key={a.id} to={a.to} className={enlaceClases}>
              {({ isActive }) => (
                <>
                  {a.label}
                  {a.acceso === 'restringido' && <Lock size={12} className="text-gray-500" aria-label="(restringido)" />}
                  {isActive && <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-vino-700" aria-hidden />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <SesionMenu />
          <button
            type="button"
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
            onClick={() => setMenuAbiertoEn(menuMovil ? null : location.pathname)}
            aria-expanded={menuMovil}
            aria-controls="menu-movil"
            aria-label={menuMovil ? 'Cerrar menú' : 'Abrir menú'}
          >
            {menuMovil ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuMovil && (
        <nav id="menu-movil" aria-label="Principal (móvil)" className="border-t border-gray-200 bg-white lg:hidden">
          <ul className="portal-container flex flex-col py-2">
            <li>
              <NavLink to="/" end className={({ isActive }) => `block rounded-lg px-3 py-3 text-base font-semibold ${isActive ? 'bg-vino-50 text-vino-800' : 'text-gray-800'}`}>
                Inicio
              </NavLink>
            </li>
            {APARTADOS.map((a) => (
              <li key={a.id}>
                <NavLink
                  to={a.to}
                  className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-base font-semibold ${isActive ? 'bg-vino-50 text-vino-800' : 'text-gray-800'}`}
                >
                  <a.icon size={18} aria-hidden className="text-gray-500" />
                  {a.label}
                  {a.acceso === 'restringido' && (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-gray-600">
                      <Lock size={12} aria-hidden /> Restringido
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
