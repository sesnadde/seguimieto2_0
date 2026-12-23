import { Link } from 'react-router-dom';
import { Lock, RotateCcw } from 'lucide-react';
import { APARTADOS } from '@/app/navegacion';
import { INSTRUMENTOS } from '@/app/instrumentos';
import { SITE } from '@/config/site';
import { IS_MOCK } from '@/config/env';
import { reiniciarMocks } from '@/shared/lib/mockStore';

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-vino-900 text-vino-100">
      <div className="portal-container grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src={SITE.logo.blanco} alt={SITE.logo.alt} width={720} height={291} className="-ml-3 h-16 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-vino-100/90">{SITE.descripcion}</p>
        </div>

        <nav aria-label="Apartados">
          <p className="text-sm font-bold text-ocre-200">Apartados</p>
          <ul className="mt-3 space-y-2 text-sm">
            {APARTADOS.map((a) => (
              <li key={a.id}>
                <Link to={a.to} className="inline-flex items-center gap-1.5 hover:text-white hover:underline">
                  {a.label}
                  {a.acceso === 'restringido' && <Lock size={12} aria-label="(restringido)" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Instrumentos">
          <p className="text-sm font-bold text-ocre-200">Instrumentos de seguimiento</p>
          <ul className="mt-3 space-y-2 text-sm">
            {INSTRUMENTOS.map((i) => (
              <li key={i.id}>
                <Link to={i.rutas.resultados} className="hover:text-white hover:underline">
                  {i.nombreCorto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="portal-container flex flex-col gap-3 py-5 text-xs text-vino-100/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {SITE.institucion} © {new Date().getFullYear()}
          </p>
          {IS_MOCK && (
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ocre-200">Modo de datos de prueba</span>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('¿Restablecer todos los datos de prueba capturados en este navegador?')) {
                    reiniciarMocks();
                    window.location.reload();
                  }
                }}
                className="inline-flex items-center gap-1 underline-offset-2 hover:text-white hover:underline"
              >
                <RotateCcw size={12} aria-hidden /> Restablecer datos de prueba
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
