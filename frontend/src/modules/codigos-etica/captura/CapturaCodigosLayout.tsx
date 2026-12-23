import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, NavLink, Outlet, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/auth/useAuth';
import { ENTIDADES_ORDENADAS, entidadPorId } from '@/shared/data/entidades';
import { Loading } from '@/shared/ui/AsyncStates';
import { SampleDataPill } from '@/shared/ui/SampleDataNotice';
import { estadoCodigos } from '../data/semilla';
import type { ContextoCaptura } from './contexto';

const PASOS = [
  { to: '', label: 'Resumen', fin: true },
  { to: 'instituciones', label: '1. Verificación de entes públicos' },
  { to: 'codigos', label: '2. Verificación de códigos de ética' },
];

/**
 * Marco de la herramienta de captura de Códigos de ética. El enlace estatal
 * trabaja siempre con su entidad (en el original, `estado` en los metadatos del
 * usuario); la administración SESNA puede consultar cualquier entidad.
 */
export default function CapturaCodigosLayout() {
  const { usuario } = useAuth();
  const [params, setParams] = useSearchParams();
  const esAdmin = usuario?.rol === 'admin';
  const entidad = esAdmin ? (entidadPorId(params.get('entidad')) ?? ENTIDADES_ORDENADAS[0]) : entidadPorId(usuario?.entidadId);

  if (!entidad) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-center">
        <p className="max-w-sm text-sm text-gray-700">Su cuenta de enlace no tiene una entidad federativa asignada. Contacte a la administración de la plataforma.</p>
      </div>
    );
  }

  const sufijo = esAdmin ? `?entidad=${entidad.id}` : '';
  const contexto: ContextoCaptura = { entidad, estado: estadoCodigos(entidad), esAdmin, sufijo };

  return (
    <div className="flex flex-1 flex-col">
      <div className="sticky top-0 z-20 border-b border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:px-6">
          <Link to="/captura" className="hidden items-center gap-1 text-xs font-semibold text-gray-600 hover:text-vino-800 sm:inline-flex">
            <ArrowLeft size={14} aria-hidden /> Captura
          </Link>
          <span className="hidden h-5 w-px bg-gray-200 sm:block" aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-gray-900">Reporte de Códigos de Ética</p>
            {!esAdmin && <p className="truncate text-xs text-gray-600">{entidad.nombre}</p>}
          </div>
          {esAdmin && (
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-600">
              Entidad
              <select
                value={entidad.id}
                onChange={(e) => setParams({ entidad: e.target.value })}
                className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm font-normal text-gray-900 focus:border-vino-700 focus:outline-none"
              >
                {ENTIDADES_ORDENADAS.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex-1" />
          <SampleDataPill />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 md:px-6" aria-label="Pasos del reporte">
          {PASOS.map((p) => (
            <NavLink
              key={p.to}
              to={`${p.to}${sufijo}`}
              end={p.fin}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'border-verde-700 text-verde-800' : 'border-transparent text-gray-600 hover:text-gray-900'}`
              }
            >
              {p.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-6">
        <Suspense fallback={<Loading />}>
          {/* `key`: cada paso se monta de nuevo al cambiar de entidad (estado limpio). */}
          <Outlet key={contexto.estado} context={contexto} />
        </Suspense>
      </div>
    </div>
  );
}
