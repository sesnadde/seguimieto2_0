import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ClipboardList, FolderOpen, Globe2, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { crearUsuarioDemo } from '@/auth/usuariosDemo';
import type { Rol } from '@/auth/types';
import { ENTIDADES_ORDENADAS, entidadPorId } from '@/shared/data/entidades';
import { Button } from '@/shared/ui/Button';
import { ChoiceGroup } from '@/shared/ui/ChoiceGroup';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Select } from '@/shared/ui/Select';

/** Solo se aceptan rutas internas como destino (evita redirecciones abiertas). */
function destinoSeguro(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/captura';
  return next;
}

/**
 * Acceso a la parte restringida. Etapa actual: sesión de DEMOSTRACIÓN (perfil y
 * entidad, sin contraseña). Etapa de backend: este formulario se sustituye por
 * el inicio de sesión del proveedor de identidad institucional; el resto de la
 * plataforma no cambia porque solo consume `useAuth()`.
 */
export default function AccesoPage() {
  const { usuario, iniciarSesion, cerrarSesion } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const destino = destinoSeguro(params.get('next'));
  const [rol, setRol] = useState<Rol>('enlace');
  const [entidad, setEntidad] = useState('PUE');

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    iniciarSesion(crearUsuarioDemo(rol, rol === 'enlace' ? entidad : undefined));
    navigate(destino, { replace: true });
  };

  return (
    <>
      <PageHeader crumbs={[{ label: 'Inicio', to: '/' }, { label: 'Acceso' }]} title="Iniciar sesión" description="Las herramientas de captura y el repositorio de documentos están disponibles para personal de la SESNA y enlaces de las Secretarías Ejecutivas estatales." />

      <div className="portal-container grid gap-8 py-10 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <section className="card p-6" aria-labelledby="acceso-titulo">
          {usuario ? (
            <div className="flex flex-col gap-4">
              <h2 id="acceso-titulo" className="text-lg font-extrabold text-gray-900">
                Sesión activa
              </h2>
              <div className="rounded-lg bg-gray-50 p-4 text-sm">
                <p className="font-bold text-gray-900">{usuario.nombre}</p>
                <p className="text-gray-600">{usuario.rol === 'admin' ? 'Administración SESNA' : entidadPorId(usuario.entidadId)?.nombre}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button icon={<ArrowRight size={16} aria-hidden />} onClick={() => navigate(destino)}>
                  Continuar
                </Button>
                <Button variant="secondary" icon={<LogOut size={16} aria-hidden />} onClick={cerrarSesion}>
                  Cerrar sesión
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={entrar} className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-vino-50 text-vino-800">
                  <KeyRound size={20} aria-hidden />
                </span>
                <h2 id="acceso-titulo" className="text-lg font-extrabold text-gray-900">
                  Sesión de demostración
                </h2>
              </div>
              <p className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700">
                Etapa de desarrollo: elija un perfil para recorrer las secciones restringidas. No se verifica identidad ni se usan contraseñas.
              </p>
              <ChoiceGroup<Rol>
                label="Perfil"
                value={rol}
                onChange={setRol}
                choices={[
                  { value: 'enlace', label: 'Enlace estatal' },
                  { value: 'admin', label: 'Administración SESNA' },
                ]}
                required
              />
              {rol === 'enlace' && (
                <Select
                  label="Entidad federativa"
                  required
                  value={entidad}
                  onChange={(e) => setEntidad(e.target.value)}
                  options={ENTIDADES_ORDENADAS.map((e) => ({ value: e.id, label: e.nombre }))}
                  hint="El enlace solo ve y captura la información de su entidad."
                />
              )}
              <Button type="submit" size="lg" icon={<ArrowRight size={16} aria-hidden />}>
                Entrar
              </Button>
            </form>
          )}
        </section>

        <section aria-labelledby="niveles" className="flex flex-col gap-4">
          <h2 id="niveles" className="text-lg font-extrabold text-gray-900">
            Niveles de acceso
          </h2>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold text-gray-900">
              <Globe2 size={18} className="text-verde-700" aria-hidden /> Público, sin sesión
            </p>
            <p className="mt-1 text-sm text-gray-600">
              <Link to="/resultados" className="font-semibold text-vino-800 hover:underline">
                Tableros de resultados
              </Link>{' '}
              y{' '}
              <Link to="/sesiones" className="font-semibold text-vino-800 hover:underline">
                sesiones del SNA
              </Link>
              .
            </p>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-bold text-gray-900">
              <ShieldCheck size={18} className="text-vino-700" aria-hidden /> Restringido, con sesión
            </p>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-gray-600">
              <li className="flex gap-2">
                <ClipboardList size={16} className="mt-0.5 shrink-0 text-gray-500" aria-hidden />
                Herramientas de captura: Informe trimestral SEAS y Códigos de ética (enlaces: su entidad; administración: todas).
              </li>
              <li className="flex gap-2">
                <FolderOpen size={16} className="mt-0.5 shrink-0 text-gray-500" aria-hidden />
                Repositorio de documentos: informes por ejercicio y documentos de consulta.
              </li>
            </ul>
          </div>
          <p className="text-xs text-gray-500">
            En la etapa de backend el acceso se hará con la cuenta institucional (proveedor de identidad común a todos los módulos) y los permisos se asignarán por rol y
            entidad.
          </p>
        </section>
      </div>
    </>
  );
}
