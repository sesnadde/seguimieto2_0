import { ArrowRight, ExternalLink, LogIn } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { DestacadoCodigos } from '@/modules/codigos-etica/resultados/Destacado';
import { DestacadoSeas } from '@/modules/seas/resultados/Destacado';
import { enlaceSesion, useSesiones, type Sesion } from '@/modules/sesiones/datos';
import { LoadError } from '@/shared/ui/AsyncStates';
import { SampleDataLabel, SampleDataNotice } from '@/shared/ui/SampleDataNotice';
import { CtaEditorial, TitularEditorial } from './inicio/Editorial';
import { EvidenciaAcumulada } from './inicio/EvidenciaAcumulada';
import { ExploraPlataforma } from './inicio/ExploraPlataforma';
import { FlujoCaptura } from './inicio/FlujoCaptura';
import { HeroPortada } from './inicio/HeroPortada';

/**
 * Portada: portal de información pública con tratamiento editorial. Sin
 * tarjetas enmarcadas ni pastillas: las secciones se separan con filetes y los
 * rótulos son texto.
 * Orden: 1) titular; 2) los dos tableros de resultados; 3) evidencia acumulada;
 * 4) cómo se construye el dato; 5) índice de apartados; 6) sesiones;
 * 7) acceso restringido.
 */
export default function HomePage() {
  return (
    <div className="bg-papel">
      <HeroPortada />

      <section aria-labelledby="titulo-resultados" className="py-16 sm:py-24">
        <div className="portal-container">
          <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <TitularEditorial id="titulo-resultados">
              Resultados <em>abiertos</em>
              <br className="hidden sm:block" /> de cada instrumento
            </TitularEditorial>
            <CtaEditorial to="/resultados" variante="contorno" icono={<ArrowRight size={14} aria-hidden />} className="self-start sm:self-auto">
              Todos los resultados
            </CtaEditorial>
          </div>
          <SampleDataNotice variante="linea" className="mb-10 max-w-3xl" />
          <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
            <DestacadoSeas variante="editorial" />
            <DestacadoCodigos variante="editorial" />
          </div>
        </div>
      </section>

      <EvidenciaAcumulada />
      <FlujoCaptura />
      <ExploraPlataforma />
      <SesionesRecientes />
      <AccesoRestringido />
    </div>
  );
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function FilaSesion({ sesion: s }: { sesion: Sesion }) {
  const { url, directo } = enlaceSesion(s);
  const [anio, mes, dia] = s.fecha.split('-').map(Number);
  return (
    <li className="group relative grid gap-x-10 gap-y-2 border-b border-tinta/20 py-6 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline">
      <p className="num font-display text-[1.75rem] leading-none text-tinta">
        {dia} {MESES[mes - 1]} <span className="text-gray-500">{anio}</span>
      </p>
      <div className="min-w-0">
        <h3 className="text-lg font-bold leading-snug text-gray-900">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 focus-visible:outline-none"
          >
            {s.titulo}
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </h3>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-gray-600">{s.descripcion}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-vino-800" aria-hidden>
        {directo ? 'Ver transmisión' : 'Buscar en YouTube'} <ExternalLink size={12} />
      </span>
    </li>
  );
}

function SesionesRecientes() {
  const { data, isPending, isError, refetch } = useSesiones();
  return (
    <section aria-labelledby="titulo-sesiones" className="border-t border-gray-200/70 py-16 sm:py-24">
      <div className="portal-container">
        <div className="mb-10 flex flex-col gap-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <TitularEditorial id="titulo-sesiones">
              Sesiones <em>recientes</em>
            </TitularEditorial>
            {data?.some((s) => s.muestra) && <SampleDataLabel className="mt-4" />}
          </div>
          <CtaEditorial to="/sesiones" variante="contorno" icono={<ArrowRight size={14} aria-hidden />} className="self-start sm:self-auto">
            Todas las sesiones
          </CtaEditorial>
        </div>
        {isError ? (
          <LoadError compact message="No se pudo cargar el catálogo de sesiones." onRetry={() => refetch()} />
        ) : isPending ? (
          <div className="flex animate-pulse flex-col gap-4" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 bg-gray-200/50" />
            ))}
          </div>
        ) : (
          <ul className="border-t border-tinta/20">
            {data.slice(0, 3).map((s) => (
              <FilaSesion key={s.id} sesion={s} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function AccesoRestringido() {
  const { usuario } = useAuth();
  return (
    <section aria-labelledby="titulo-restringido" className="border-t border-gray-200/70 py-16 sm:py-24">
      <div className="portal-container grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-2xl">
          <TitularEditorial id="titulo-restringido">
            ¿Es enlace de una Secretaría Ejecutiva <em>estatal</em>?
          </TitularEditorial>
          <p className="mt-5 text-[15px] leading-relaxed text-gray-700">
            Las herramientas de captura y el repositorio de documentos están disponibles para las personas enlace de las Secretarías Ejecutivas estatales y para el personal de
            la SESNA.
          </p>
        </div>
        {usuario ? (
          <CtaEditorial to="/captura" icono={<ArrowRight size={14} aria-hidden />}>
            Ir a mis herramientas
          </CtaEditorial>
        ) : (
          <CtaEditorial to="/acceso?next=%2Fcaptura" icono={<LogIn size={14} aria-hidden />}>
            Iniciar sesión
          </CtaEditorial>
        )}
      </div>
    </section>
  );
}
