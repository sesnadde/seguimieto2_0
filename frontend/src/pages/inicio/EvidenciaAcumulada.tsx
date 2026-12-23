import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { resumirCodigos, useResultadosCodigos } from '@/modules/codigos-etica/resultados/datos';
import { resumenSeas, useFilasSesea } from '@/modules/seas/resultados/datos';
import { DataTable } from '@/shared/dataviz/ChartCard';
import { SampleDataLabel } from '@/shared/ui/SampleDataNotice';
import { CtaEditorial, Odometro, TitularEditorial } from './Editorial';
import { useEnVista } from './hooks';

/** Rampa de un solo tono (ocre institucional), de claro a oscuro con el tiempo. */
const OCRES = ['#efe1b4', '#e6d194', '#dcc27a', '#d1ae5c', '#c49a42', '#b8862b', '#a57f2c', '#8f6c23', '#77591c'];
const FILAS = 15;
const SUBCOLUMNAS = 3;

function colorAnio(i: number, n: number): string {
  return OCRES[Math.round((i / Math.max(1, n - 1)) * (OCRES.length - 1))];
}

/** Ruido determinista para el tramado de píxeles (solo textura, no altera la altura). */
function ruido(a: number, b: number, c: number): number {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

/**
 * Escalera de píxeles: una barra por año con el total acumulado de códigos de
 * ética publicados. Etiquetas directas con cifras en tres años y tabla de datos.
 */
function EscaleraCodigos({ serie }: { serie: { x: string; y: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useEnVista(ref, { unaVez: true });
  const n = serie.length;
  const max = Math.max(1, ...serie.map((p) => p.y));
  const anotadas = new Set([0, Math.floor((n - 1) / 2), n - 1]);

  return (
    <figure className="relative">
      <div
        className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 opacity-70"
        style={{ background: 'repeating-radial-gradient(circle at 70% 115%, transparent 0 46px, rgb(22 26 29 / 0.05) 46px 47px)' }}
        aria-hidden
      />
      <div ref={ref} className="relative h-[17rem] sm:h-[21rem]" role="img" aria-label={`Códigos de ética publicados, acumulado por año: ${serie.map((p) => `${p.x}, ${p.y.toLocaleString('es-MX')}`).join('; ')}.`}>
        {/* El margen superior (top-12) deja espacio a la etiqueta del último año. */}
        <div className="absolute inset-x-0 bottom-0 top-12">
          <div className="absolute inset-0 flex items-end gap-[3px]">
            {serie.map((p, i) => {
              const celdas = (p.y / max) * FILAS;
              const llenas = Math.floor(celdas);
              const parcial = celdas - llenas;
              const color = colorAnio(i, n);
              return (
                <div
                  key={p.x}
                  className="flex h-full flex-1 items-end transition-[clip-path] duration-700 ease-out motion-reduce:transition-none"
                  style={{ clipPath: visible ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)', transitionDelay: `${i * 90}ms` }}
                  title={`${p.x}: ${p.y.toLocaleString('es-MX')} códigos acumulados`}
                >
                  {Array.from({ length: SUBCOLUMNAS }, (_, s) => (
                    <div key={s} className="flex h-full flex-1 flex-col-reverse">
                      {Array.from({ length: llenas + (parcial > 0.05 ? 1 : 0) }, (_, k) => {
                        const tope = k >= llenas - 2;
                        const aclarar = tope && ruido(i, s, k) < 0.45;
                        const opacidad = k === llenas ? Math.max(0.25, parcial) : aclarar ? 0.55 + ruido(k, i, s) * 0.3 : 1;
                        return <div key={k} style={{ height: `${100 / FILAS}%`, background: color, opacity: opacidad }} />;
                      })}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {serie.map((p, i) =>
            anotadas.has(i) ? (
              // Rótulo directo: la cifra sobre la barra y un trazo corto que la une a ella.
              <div
                key={p.x}
                className="absolute z-10 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
                style={{ left: `${((i + 0.5) / n) * 100}%`, bottom: `calc(${(p.y / max) * 100}% + 4px)` }}
                aria-hidden
              >
                <Odometro valor={p.y} activo={visible} className="font-display text-[1.65rem] leading-none text-tinta" />
                <span className="mt-1 h-3 w-px bg-tinta/60" />
              </div>
            ) : null,
          )}
        </div>
      </div>
      <div className="mt-2 flex gap-[3px] font-mono text-[11px] text-gray-500" aria-hidden>
        {serie.map((p) => (
          <span key={p.x} className="flex-1 text-center">
            {p.x}
          </span>
        ))}
      </div>
      <figcaption className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-gray-600">
        <span>Fuente: registro de los entes públicos obligados.</span>
        <SampleDataLabel />
      </figcaption>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-vino-800 hover:underline">Ver los datos</summary>
        <div className="mt-3 max-w-sm overflow-hidden rounded-lg border border-gray-200 bg-white">
          <DataTable
            caption="Códigos de ética publicados, acumulado por año"
            filas={serie}
            columnas={[
              { key: 'a', label: 'Año', render: (p) => p.x },
              { key: 'v', label: 'Códigos acumulados', num: true, render: (p) => p.y.toLocaleString('es-MX') },
            ]}
          />
        </div>
      </details>
    </figure>
  );
}

export function EvidenciaAcumulada() {
  const codigos = useResultadosCodigos();
  const filas = useFilasSesea();
  const ref = useRef<HTMLDListElement>(null);
  const visible = useEnVista(ref, { unaVez: true });
  const rc = codigos.data ? resumirCodigos(codigos.data) : null;
  const rs = filas.data ? resumenSeas(filas.data) : null;

  const cifras = [
    { etiqueta: 'Entidades con información en el último informe SEAS', valor: rs?.entidadesConInformacion ?? null, de: rs ? `de ${rs.entidadesTotales}` : '' },
    { etiqueta: 'Designaciones vigentes en los Sistemas Estatales', valor: rs?.indicadores.designacionesVigentes ?? null, de: rs ? `de ${rs.indicadores.designacionesTotal.toLocaleString('es-MX')}` : '' },
    { etiqueta: 'Códigos de ética que cumplen los Lineamientos', valor: rc?.nacional.cumplen ?? null, de: rc ? `de ${rc.nacional.publicados.toLocaleString('es-MX')}` : '' },
  ];

  return (
    <section aria-labelledby="titulo-evidencia" className="overflow-hidden bg-papel py-16 sm:py-24">
      <div className="portal-container grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <TitularEditorial id="titulo-evidencia">
            Seguimiento a la emisión de <em> códigos de ética</em>
          </TitularEditorial>
          <div className="mt-6 max-w-md space-y-4 text-[15px] leading-relaxed text-gray-700">
            <p>
              Cada trimestre, las Secretarías Ejecutivas estatales reportan el avance de sus sistemas anticorrupción; cada ejercicio, los entes públicos registran sus códigos
              de ética. <b className="font-bold text-tinta">Reunir esa información en un solo lugar</b> permite ver tendencias, comparar entidades y orientar decisiones.
            </p>
            <p>
              Esta plataforma es la capa que convierte los reportes en <b className="font-bold text-tinta">evidencia pública</b>.
            </p>
          </div>
          <dl ref={ref} className="mt-8 max-w-md divide-y divide-gray-200 border-y border-gray-200">
            {cifras.map((c) => (
              <div key={c.etiqueta} className="flex items-baseline justify-between gap-6 py-3">
                <dt className="text-sm text-gray-700">{c.etiqueta}</dt>
                <dd className="shrink-0 text-right">
                  <Odometro valor={c.valor} activo={visible} className="font-display text-3xl leading-none text-tinta" />
                  {c.de && <span className="ml-1.5 font-mono text-[11px] text-gray-500">{c.de}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8">
            <CtaEditorial to="/resultados/codigos-etica" variante="contorno" icono={<ArrowRight size={14} aria-hidden />}>
              Tablero de códigos de ética
            </CtaEditorial>
          </div>
        </div>

        <div className="relative">
          <p className="text-sm font-bold text-gray-900">Códigos de ética publicados</p>
          <p className="mb-2 text-xs text-gray-600">Total acumulado por año de publicación</p>
          {rc && rc.serie.length > 0 ? <EscaleraCodigos serie={rc.serie} /> : <div className="h-[21rem] animate-pulse rounded-lg bg-white/60" aria-hidden />}
        </div>
      </div>
    </section>
  );
}
