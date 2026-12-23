import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useAuth } from './useAuth';
import type { Permiso } from './types';
import { ButtonLink } from '@/shared/ui/Button';

/**
 * Protege contenido restringido. Sin sesión muestra por qué la sección es
 * restringida y cómo acceder; con sesión pero sin permiso, lo indica. Nunca
 * redirige en silencio: la persona siempre sabe dónde está y qué falta.
 */
export function RequireAccess({ permiso, titulo, children }: { permiso: Permiso; titulo: string; children: ReactNode }) {
  const { usuario, puede } = useAuth();
  const location = useLocation();

  if (!usuario) {
    const next = encodeURIComponent(location.pathname + location.search);
    return (
      <AccessMessage
        icon={<Lock size={22} aria-hidden />}
        titulo={`${titulo}: contenido restringido`}
        texto="Esta sección está disponible para personal de la SESNA y enlaces de las Secretarías Ejecutivas de los Sistemas Estatales Anticorrupción. Inicie sesión para continuar."
        accion={
          <ButtonLink to={`/acceso?next=${next}`} icon={<LogIn size={16} aria-hidden />}>
            Iniciar sesión
          </ButtonLink>
        }
      />
    );
  }

  if (!puede(permiso)) {
    return (
      <AccessMessage
        icon={<ShieldAlert size={22} aria-hidden />}
        titulo="Sin permiso para esta sección"
        texto="Su cuenta no tiene asignado este módulo. Si considera que es un error, contacte a la administración de la plataforma."
        accion={
          <ButtonLink to="/" variant="secondary">
            Ir al inicio
          </ButtonLink>
        }
      />
    );
  }

  return <>{children}</>;
}

function AccessMessage({ icon, titulo, texto, accion }: { icon: ReactNode; titulo: string; texto: string; accion: ReactNode }) {
  return (
    <div className="portal-container flex min-h-[55vh] items-center justify-center py-16">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-vino-50 text-vino-800">{icon}</div>
        <h1 className="text-2xl font-extrabold">{titulo}</h1>
        <p className="mt-3 text-gray-600">{texto}</p>
        <div className="mt-6 flex justify-center">{accion}</div>
      </div>
    </div>
  );
}
