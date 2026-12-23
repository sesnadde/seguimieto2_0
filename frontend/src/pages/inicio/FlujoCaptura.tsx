import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { ACENTOS, instrumentoPorId, type InstrumentoId } from '@/app/instrumentos';
import { BLOQUES_REPORTERO } from '@/modules/seas/captura/data/bloques';
import { resumenSeas, useFilasSesea } from '@/modules/seas/resultados/datos';
import { ENTIDADES_ORDENADAS } from '@/shared/data/entidades';
import { textoTrimestre } from '@/shared/lib/format';
import { CtaEditorial, Odometro, TitularEditorial } from './Editorial';
import { useEnVista, usePrefiereMovimientoReducido } from './hooks';

/* ───────────── Diagrama: las 32 entidades alimentan la plataforma ───────────── */

/* Abanico: dos arcos de entidades convergen en el nodo de las Secretarías
   Ejecutivas, que está en el centro de ambos; debajo, plataforma y tableros. */
const W = 700;
const H = 478;
const CX = 350;
const CY = 336;
const ARCOS = [
  { radio: 318, entidades: ENTIDADES_ORDENADAS.slice(0, 18) },
  { radio: 228, entidades: ENTIDADES_ORDENADAS.slice(18) },
];
const Y_PLATAFORMA = CY + 60;
const Y_TABLEROS = CY + 118;
const MONO = '"Noto Sans Variable", "Noto Sans", system-ui, sans-serif';
const PAPEL = '#f7f5f0';
/** Ancho aproximado (holgado) de un carácter de Noto Sans a 10.5 px. */
const ANCHO_CARACTER = 6.4;

function posiciones() {
  return ARCOS.flatMap(({ radio, entidades }) =>
    entidades.map((e, t) => {
      const ang = Math.PI + ((t + 0.5) * Math.PI) / entidades.length;
      return { e, x: CX + radio * Math.cos(ang), y: CY + radio * Math.sin(ang) };
    }),
  );
}
const PUNTOS = posiciones();

function useEstadoEntidades() {
  const { data } = useFilasSesea();
  const r = data ? resumenSeas(data) : null;
  const conInfo = (id: string) => (r ? r.grados[id] !== null && r.grados[id] !== undefined : false);
  const periodo = r ? `${textoTrimestre(r.periodo.trimestre)} de ${r.periodo.anio}` : 'el último periodo';
  const total = ENTIDADES_ORDENADAS.filter((e) => conInfo(e.id)).length;
  const descripcion = `Las 32 entidades federativas envían su información a la plataforma, que la publica en los tableros de resultados. ${total} entidades tienen información en ${periodo}.`;
  return { conInfo, periodo, descripcion };
}

/** Versión de escritorio: abanico en SVG. */
function AbanicoEntidades({ conInfo, periodo, descripcion }: ReturnType<typeof useEstadoEntidades>) {
  const ids = useId();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="hidden h-auto w-full sm:block" role="img" aria-labelledby={`${ids}-t ${ids}-d`}>
      <title id={`${ids}-t`}>De las Secretarías Ejecutivas estatales a los tableros públicos</title>
      <desc id={`${ids}-d`}>{descripcion}</desc>
      {PUNTOS.map(({ e, x, y }, i) =>
        conInfo(e.id) ? (
          <g key={`l-${e.id}`}>
            <line x1={x} y1={y} x2={CX} y2={CY} stroke="#9b2247" strokeOpacity="0.12" strokeWidth="1" />
            <line x1={x} y1={y} x2={CX} y2={CY} stroke="#9b2247" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" className="flujo" style={{ animationDelay: `${(i * 0.53) % 3.6}s` }} />
          </g>
        ) : null,
      )}

      <line x1={CX} y1={CY} x2={CX} y2={Y_TABLEROS} stroke="#161a1d" strokeWidth="1.2" />

      {PUNTOS.map(({ e, x, y }) => {
        const activo = conInfo(e.id);
        // Punto relleno = con información; punto hueco = sin información (no depende solo del color).
        const ancho = e.id.length * ANCHO_CARACTER;
        return (
          <g key={e.id} transform={`translate(${x} ${y})`}>
            <title>{`${e.nombre}: ${activo ? `con información en ${periodo}` : 'sin información'}`}</title>
            <rect x={-ancho / 2 - 13} y="-9" width={ancho + 18} height="18" fill={PAPEL} />
            <circle cx={-ancho / 2 - 6} cy="0" r="3" fill={activo ? '#9b2247' : PAPEL} stroke={activo ? '#9b2247' : '#8a8a8e'} strokeWidth="1.2" />
            <text x="2" textAnchor="middle" dy="3.6" fontFamily={MONO} fontSize="10.5" fontWeight={activo ? 600 : 400} fill={activo ? '#7d1a3a' : '#76767a'}>
              {e.id}
            </text>
          </g>
        );
      })}

      <g transform={`translate(${CX} ${CY})`}>
        <rect x="-118" y="-14" width="236" height="28" fill={PAPEL} />
        <text textAnchor="middle" dy="4.5" fontSize="13.5" fontWeight="700" fill="#7d1a3a">
          Secretarías Ejecutivas estatales
        </text>
      </g>
      <g transform={`translate(${CX} ${Y_PLATAFORMA})`}>
        <rect x="-92" y="-16" width="184" height="32" fill="#161a1d" />
        <text textAnchor="middle" dy="4" fontFamily={MONO} fontSize="11" letterSpacing="1.6" fill="#ffffff">
          PLATAFORMA UPPSNA
        </text>
      </g>
      <g transform={`translate(${CX} ${Y_TABLEROS})`}>
        <rect x="-70" y="-14" width="140" height="28" fill={PAPEL} />
        <text textAnchor="middle" dy="4.5" fontSize="13.5" fontWeight="700" fill="#161a1d">
          Tableros públicos
        </text>
      </g>
    </svg>
  );
}

/** Versión móvil: rejilla de 4 columnas legible a tamaño de teléfono, con el mismo recorrido. */
function RejillaEntidades({ conInfo, periodo, descripcion }: ReturnType<typeof useEstadoEntidades>) {
  return (
    <div className="sm:hidden" role="img" aria-label={descripcion}>
      <ul className="grid grid-cols-4 gap-x-3 gap-y-1.5">
        {ENTIDADES_ORDENADAS.map((e) => {
          const activo = conInfo(e.id);
          return (
            <li
              key={e.id}
              title={`${e.nombre}: ${activo ? `con información en ${periodo}` : 'sin información'}`}
              className={`flex items-center gap-1.5 font-mono text-[11px] ${activo ? 'font-semibold text-[#7d1a3a]' : 'text-gray-600'}`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full border ${activo ? 'border-vino-700 bg-vino-700' : 'border-gray-500'}`} aria-hidden />
              {e.id}
            </li>
          );
        })}
      </ul>
      <svg viewBox="0 0 320 40" preserveAspectRatio="none" className="mt-2 h-10 w-full" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <line key={i} x1={(i + 0.5) * 80} y1="0" x2="160" y2="40" stroke="#9b2247" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="flex flex-col items-center text-center">
        <span className="py-1 text-[13.5px] font-bold text-[#7d1a3a]">Secretarías Ejecutivas estatales</span>
        <span className="h-4 w-px bg-tinta" />
        <span className="bg-tinta px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white">PLATAFORMA UPPSNA</span>
        <span className="h-4 w-px bg-tinta" />
        <span className="py-1 text-[13.5px] font-bold text-tinta">Tableros públicos</span>
      </div>
    </div>
  );
}

function DiagramaEntidades() {
  const estado = useEstadoEntidades();
  return (
    <figure>
      <AbanicoEntidades {...estado} />
      <RejillaEntidades {...estado} />
      <figcaption className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-gray-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-vino-700" aria-hidden /> Con información · {estado.periodo}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full border border-gray-500" aria-hidden /> Sin información
        </span>
      </figcaption>
    </figure>
  );
}

/* ─────────────── Tarjeta: el recorrido de la captura, paso a paso ─────────────── */

const RECORRIDOS: Record<InstrumentoId, { etiqueta: string; titulo: string; pasos: string[]; cifra: number; unidad: string }> = {
  seas: {
    etiqueta: 'SEAS',
    titulo: 'Del informe trimestral al tablero público',
    pasos: [
      'Identificación y designaciones vigentes',
      'Sesiones de los órganos colegiados y presupuesto',
      'Estructura de plazas y capacitación',
      'Cambios normativos y avances de la política estatal',
      'Revisión y envío del informe',
      'Grado de consolidación publicado en el tablero',
    ],
    cifra: BLOQUES_REPORTERO.length,
    unidad: 'secciones de captura',
  },
  'codigos-etica': {
    etiqueta: 'Códigos de ética',
    titulo: 'Del padrón de entes obligados al mapa de cumplimiento',
    pasos: [
      'Validación de los entes públicos obligados',
      'Registro de cada código: enlace, fecha y apego a los Lineamientos',
      'Envío de la validación y acuse con folio',
      'Cumplimiento por entidad publicado en el tablero',
    ],
    cifra: 3,
    unidad: 'pasos de captura',
  },
};

function TarjetaRecorrido() {
  const [instrumento, setInstrumento] = useState<InstrumentoId>('seas');
  const [tic, setTic] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const enVista = useEnVista(ref);
  const reducido = usePrefiereMovimientoReducido();
  const rec = RECORRIDOS[instrumento];
  const n = rec.pasos.length;
  const acento = ACENTOS[instrumentoPorId(instrumento).acento];
  // Con movimiento reducido, todos los pasos se muestran completos y sin bucle.
  const paso = reducido ? n : Math.min(tic, n);

  useEffect(() => {
    if (reducido || !enVista) return;
    const id = window.setInterval(() => setTic((t) => (t >= n + 2 ? 0 : t + 1)), 1100);
    return () => window.clearInterval(id);
  }, [reducido, enVista, n]);

  return (
    <article ref={ref} className="rounded-[6px] border border-gray-300/80 bg-white p-6 sm:p-7">
      <div className="flex flex-wrap gap-x-6 border-b border-gray-300/70" role="group" aria-label="Instrumento">
        {(Object.keys(RECORRIDOS) as InstrumentoId[]).map((id) => {
          const activo = id === instrumento;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={activo}
              title={instrumentoPorId(id).nombre}
              onClick={() => {
                setInstrumento(id);
                setTic(0);
              }}
              className={`-mb-px min-h-[44px] border-b-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                activo ? 'border-tinta text-tinta' : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {RECORRIDOS[id].etiqueta}
            </button>
          );
        })}
      </div>

      <h3 className="mt-6 font-display text-[2rem] font-normal leading-[1.05] text-tinta">{rec.titulo}</h3>
      <p className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-gray-600">
        <Lock size={12} aria-hidden /> Acceso con sesión · enlaces estatales y SESNA
      </p>

      {/* En teléfono la cifra va arriba, en línea; desde sm, a la derecha de la lista. */}
      <div className="mt-6 grid gap-5 border-t border-gray-300/70 pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-6">
        <ol className="space-y-2.5">
          {rec.pasos.map((texto, i) => {
            const hecho = i < paso;
            const actual = i === paso;
            return (
              <li key={texto} className="flex items-start gap-2.5 text-sm">
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                    hecho ? `${acento.solido} text-white` : actual ? `border border-dashed ${acento.borde} animate-spin [animation-duration:2.4s]` : 'border border-gray-300'
                  }`}
                  aria-hidden
                >
                  {hecho && <Check size={10} strokeWidth={3} />}
                </span>
                <span className={`transition-colors duration-300 ${hecho ? 'text-gray-900' : 'text-gray-500'}`}>{texto}</span>
              </li>
            );
          })}
        </ol>
        <div className="order-first flex items-baseline gap-3 sm:order-none sm:block sm:text-right">
          <Odometro valor={rec.cifra} activo={enVista || reducido} className="font-display text-5xl leading-none text-tinta" />
          <p className="text-sm text-gray-700 sm:ml-auto sm:mt-2 sm:max-w-[7rem]">{rec.unidad}</p>
        </div>
      </div>

      <div className="mt-6 border-t border-gray-300/70 pt-5">
        <CtaEditorial to="/captura" variante="contorno" icono={<ArrowRight size={14} aria-hidden />}>
          Conocer las herramientas
        </CtaEditorial>
      </div>
    </article>
  );
}

export function FlujoCaptura() {
  return (
    <section aria-labelledby="titulo-flujo" className="border-t border-gray-200/70 bg-papel py-16 sm:py-24">
      <div className="portal-container">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
          <TitularEditorial id="titulo-flujo">
            De cada Secretaría Ejecutiva <em>al dato público</em>
          </TitularEditorial>
          <p className="max-w-md text-[15px] leading-relaxed text-gray-700">
            Las personas enlace capturan la información de su entidad en herramientas de acceso restringido. Al enviarla, <b className="font-bold text-tinta">se integra a
            los tableros públicos</b> sin pasos intermedios.
          </p>
        </div>
        <div className="mt-12 grid items-center gap-12 sm:mt-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <DiagramaEntidades />
          <TarjetaRecorrido />
        </div>
      </div>
    </section>
  );
}
