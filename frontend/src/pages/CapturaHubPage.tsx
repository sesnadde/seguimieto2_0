import { ArrowRight, CalendarDays, CheckCircle2, Lock, LogIn, ShieldAlert, Users } from 'lucide-react';
import { INSTRUMENTOS, type Instrumento } from '@/app/instrumentos';
import { useAuth } from '@/auth/useAuth';
import type { Permiso } from '@/auth/types';
import { entidadPorId } from '@/shared/data/entidades';
import { ButtonLink } from '@/shared/ui/Button';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Pill } from '@/shared/ui/Pill';

const PERMISO: Record<Instrumento['id'], Permiso> = {
  seas: 'captura:seas',
  'codigos-etica': 'captura:codigos-etica',
};

/**
 * Concentrador de herramientas de captura. Es visible sin sesión para que se
 * sepa qué hace cada herramienta y quién la usa; el acceso a cada una se
 * controla por permiso (ver `RequireAccess` en las rutas).
 */
export default function CapturaHubPage() {
  const { usuario } = useAuth();
  const entidad = entidadPorId(usuario?.entidadId);
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/' }, { label: 'Captura' }]}
        title="Tableros de captura"
        description="Herramientas para registrar, revisar y enviar la información de cada instrumento de seguimiento."
        meta={
          usuario ? (
            <Pill tone="good" icon={<CheckCircle2 size={12} aria-hidden />}>
              Sesión iniciada · {usuario.rol === 'admin' ? 'Administración SESNA' : `Enlace ${entidad?.nombre ?? ''}`}
            </Pill>
          ) : (
            <EtiquetaAcceso restringido />
          )
        }
      />
      <div className="portal-container flex flex-col gap-6 py-10">
        {!usuario && (
          <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              Las herramientas de captura están disponibles para las personas enlace de las Secretarías Ejecutivas estatales y para el personal de la SESNA.
            </p>
            <ButtonLink to="/acceso?next=%2Fcaptura" className="shrink-0" icon={<LogIn size={16} aria-hidden />}>
              Iniciar sesión
            </ButtonLink>
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-2">
          {INSTRUMENTOS.map((i) => (
            <TarjetaHerramienta key={i.id} instrumento={i} />
          ))}
        </div>
      </div>
    </>
  );
}

function TarjetaHerramienta({ instrumento: i }: { instrumento: Instrumento }) {
  const { usuario, puede } = useAuth();
  const permitido = !!usuario && puede(PERMISO[i.id]);
  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="flex flex-1 flex-col gap-4 p-6">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">{i.nombreCorto}</h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-600">
              <CalendarDays size={14} className="text-gray-500" aria-hidden />
              {i.periodicidad}
            </p>
          </div>
          {permitido ? (
            <Pill tone="good" icon={<CheckCircle2 size={12} aria-hidden />}>
              Con acceso
            </Pill>
          ) : usuario ? (
            <Pill tone="warning" icon={<ShieldAlert size={12} aria-hidden />}>
              Sin permiso
            </Pill>
          ) : (
            <Pill tone="neutral" icon={<Lock size={12} aria-hidden />}>
              Restringido
            </Pill>
          )}
        </header>
        <p className="text-sm text-gray-700">{i.captura.descripcion}</p>
        <p className="flex items-start gap-2 text-sm text-gray-600">
          <Users size={16} className="mt-0.5 shrink-0 text-gray-500" aria-hidden />
          {i.captura.usuarios}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
          {permitido ? (
            <ButtonLink to={i.rutas.captura} iconRight={<ArrowRight size={16} aria-hidden />}>
              Abrir herramienta
            </ButtonLink>
          ) : (
            <ButtonLink to={`/acceso?next=${encodeURIComponent(i.rutas.captura)}`} variant="secondary" icon={<LogIn size={16} aria-hidden />}>
              {usuario ? 'Cambiar de perfil' : 'Iniciar sesión para abrir'}
            </ButtonLink>
          )}
          <ButtonLink to={i.rutas.resultados} variant="tertiary">
            Ver resultados públicos
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
