import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { instrumentoPorId } from '@/app/instrumentos';
import { DataTable } from '@/shared/dataviz/ChartCard';
import { ESCALA_PORCENTAJE } from '@/shared/dataviz/palette';
import { entidadPorId } from '@/shared/data/entidades';
import { fechaLarga, formatoNumero, formatoPorcentaje, textoTrimestre } from '@/shared/lib/format';
import { EtiquetaAcceso } from '@/shared/ui/EtiquetaAcceso';
import { SampleDataLabel } from '@/shared/ui/SampleDataNotice';
import { NIVELES_CONSOLIDACION } from '@/modules/seas/resultados/lib/constants';
import { resumenSeas, useFilasSesea } from '@/modules/seas/resultados/datos';
import { useResultadosCodigos } from '@/modules/codigos-etica/resultados/datos';
import { useSesiones, type Organo } from '@/modules/sesiones/datos';
import { TitularEditorial } from './Editorial';

/**
 * «Explora la plataforma»: índice de los apartados, sin tarjetas ni pastillas.
 *
 * - Datos públicos: una fila por apartado, con su cifra principal, una gráfica de
 *   barras con valores rotulados (sin leyenda que descifrar) y la tabla de datos.
 * Las filas se separan con filetes; nada queda oculto tras un clic.
 */

/** Gris de contexto para barras no destacadas (con valor rotulado al final). */
const CONTEXTO = '#b4b4b8';

const ORGANOS: { id: Organo; corto: string }[] = [
  { id: 'Comité Coordinador', corto: 'Comité Coordinador' },
  { id: 'Comité Rector del Sistema Nacional de Fiscalización', corto: 'Comité Rector del SNF' },
];

const RESPUESTAS: { id: string; label: string }[] = [
  { id: 'Sí', label: 'Cuenta con código' },
  { id: 'No', label: 'No cuenta con código' },
  { id: 'No se recibió información', label: 'Sin información recibida' },
  { id: '', label: 'Pendiente de captura' },
];

/* ─────────────────────────────── Piezas ─────────────────────────────── */

function EnlaceTexto({ to, children, icono }: { to: string; children: ReactNode; icono?: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-tinta underline decoration-tinta/30 underline-offset-[6px] transition-colors hover:decoration-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vino-700"
    >
      {children}
      {icono ?? <ArrowRight size={14} aria-hidden />}
    </Link>
  );
}

interface Barra {
  id: string;
  etiqueta: string;
  sub?: string;
  valor: number;
  color: string;
  rayado?: boolean;
  /** Texto secundario junto al valor (p. ej., porcentaje). */
  secundario?: string;
  /** Detalle para el título nativo al pasar el cursor. */
  detalle?: string;
  enfasis?: boolean;
}

/**
 * Barras horizontales con el valor rotulado al final de cada una. La etiqueta
 * nombra la categoría, así que no hace falta leyenda. Base recta, extremo
 * redondeado de 4 px y una línea de base común.
 */
function BarrasRotuladas({ filas, ariaLabel, anchoValor = '3rem' }: { filas: Barra[]; ariaLabel: string; anchoValor?: string }) {
  const tope = Math.max(1, ...filas.map((f) => f.valor));
  return (
    <ul aria-label={ariaLabel} className="divide-y divide-gray-300/50">
      {filas.map((f) => (
        <li
          key={f.id}
          title={f.detalle}
          className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_var(--valor)] items-center gap-x-3 py-2 text-sm sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_var(--valor)] sm:gap-x-4"
          style={{ '--valor': anchoValor } as CSSProperties}
        >
          <span className="min-w-0">
            <span className={`block leading-tight ${f.enfasis ? 'font-bold text-gray-900' : 'text-gray-800'}`}>{f.etiqueta}</span>
            {f.sub && <span className="block font-mono text-[10.5px] text-gray-500">{f.sub}</span>}
          </span>
          <span className="relative h-3.5 border-l border-gray-500" aria-hidden>
            <span
              className={`absolute inset-y-0 left-0 rounded-r-[4px] ${f.rayado ? 'hatch-none' : ''}`}
              style={{ width: `${(f.valor / tope) * 100}%`, minWidth: f.valor > 0 ? 3 : 0, background: f.rayado ? undefined : f.color }}
            />
          </span>
          <span className="whitespace-nowrap text-right">
            <span className="num font-semibold text-gray-900">{formatoNumero(f.valor)}</span>
            {f.secundario && <span className="ml-1.5 font-mono text-[11px] text-gray-500">{f.secundario}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

function VerDatos({ children }: { children: ReactNode }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-vino-800 hover:underline">Ver los datos</summary>
      <div className="mt-1 overflow-x-auto">{children}</div>
    </details>
  );
}

function FilaDatos({
  titulo,
  cifra,
  cifraTexto,
  descripcion,
  destino,
  tituloGrafica,
  notaGrafica,
  grafica,
  tabla,
}: {
  titulo: string;
  cifra: ReactNode;
  cifraTexto: ReactNode;
  descripcion: string;
  destino: { to: string; label: string };
  tituloGrafica: string;
  notaGrafica?: ReactNode;
  grafica: ReactNode;
  tabla: ReactNode;
}) {
  return (
    <article className="grid gap-8 border-t border-tinta/20 py-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
      <div>
        <h3 className="font-display text-[2rem] font-normal leading-[1.05] text-tinta">{titulo}</h3>
        <p className="num mt-5 font-display text-6xl leading-none text-tinta">{cifra}</p>
        <p className="mt-2 max-w-sm text-sm font-semibold text-gray-800">{cifraTexto}</p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-600">{descripcion}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
          <EtiquetaAcceso />
          <SampleDataLabel />
        </div>
        <div className="mt-3">
          <EnlaceTexto to={destino.to}>{destino.label}</EnlaceTexto>
        </div>
      </div>
      <div className="min-w-0 lg:pt-2">
        <p className="text-sm font-bold text-gray-900">{tituloGrafica}</p>
        {notaGrafica && <p className="mt-0.5 text-xs text-gray-600">{notaGrafica}</p>}
        <div className="mt-4">{grafica}</div>
        <VerDatos>{tabla}</VerDatos>
      </div>
    </article>
  );
}

function Esqueleto() {
  return (
    <div className="flex animate-pulse flex-col gap-3" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-6 bg-gray-200/60" />
      ))}
    </div>
  );
}

/* ─────────────────────────────── Sección ─────────────────────────────── */

export function ExploraPlataforma() {
  const filasSeas = useFilasSesea();
  const codigos = useResultadosCodigos();
  const sesiones = useSesiones();

  const d = useMemo(() => {
    const resumen = filasSeas.data ? resumenSeas(filasSeas.data) : null;
    const niveles = resumen?.niveles ?? {};
    const ids = Object.keys(niveles);
    const nombres = (pred: (n: number | null) => boolean) =>
      ids
        .filter((id) => pred(niveles[id]))
        .map((id) => entidadPorId(id)?.nombre ?? id)
        .sort((a, b) => a.localeCompare(b, 'es'));
    const porNivel = NIVELES_CONSOLIDACION.map((n, i) => ({ nivel: n.nivel, rango: n.rango.replace(' al ', '–'), i, entidades: nombres((v) => v === i) })).reverse();
    const sinInfo = nombres((v) => v === null);

    const detalle = codigos.data?.estados.flatMap((e) => e.detalle) ?? [];
    const respuestas = RESPUESTAS.map((r) => ({ ...r, n: detalle.filter((x) => x.cuenta_codigo === r.id).length }));

    const lista = sesiones.data ?? [];
    const anios = [...new Set(lista.map((s) => s.anio))].sort((a, b) => b - a);
    const porAnio = anios.map((anio) => {
      const del = lista.filter((s) => s.anio === anio);
      return { anio, total: del.length, porOrgano: ORGANOS.map((o) => del.filter((s) => s.organo === o.id).length) };
    });
    const reciente = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha))[0] ?? null;

    return {
      resumen,
      periodo: resumen ? `${textoTrimestre(resumen.periodo.trimestre)} de ${resumen.periodo.anio}` : '',
      porNivel,
      sinInfo,
      totalEntidades: ids.length,
      avanzadas: porNivel.filter((g) => g.i >= 3).reduce((a, g) => a + g.entidades.length, 0),
      detalle,
      respuestas,
      lista,
      anios,
      porAnio,
      reciente,
    };
  }, [filasSeas.data, codigos.data, sesiones.data]);

  const seas = instrumentoPorId('seas');
  const ce = instrumentoPorId('codigos-etica');
  const totalEntes = d.detalle.length;
  const conCodigo = d.respuestas[0].n;

  return (
    <section aria-labelledby="titulo-explora" className="border-t border-gray-200/70 py-16 sm:py-24">
      <div className="portal-container">
        <div className="mb-10 grid gap-6 sm:mb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
          <TitularEditorial id="titulo-explora">
            Lo que encontrará <em>en cada apartado</em>
          </TitularEditorial>
          <p className="max-w-md text-[15px] leading-relaxed text-gray-700">
            Cifras principales de cada apartado, todas de <b className="font-bold text-tinta">consulta libre</b>. Cada fila enlaza al apartado completo.
          </p>
        </div>

        <FilaDatos
          titulo="Niveles de consolidación de los sistemas estatales"
          cifra={filasSeas.isPending ? '…' : formatoNumero(d.avanzadas)}
          cifraTexto={d.resumen ? `de ${d.totalEntidades} entidades están en nivel N3 o N4 · ${d.periodo}` : 'entidades en nivel N3 o N4'}
          descripcion="El nivel resume el grado de consolidación de cada sistema estatal: de N0 (0%) a N4 (76% a 100%)."
          destino={{ to: seas.rutas.resultados, label: 'Abrir el tablero SEAS' }}
          tituloGrafica="Entidades por nivel de consolidación"
          notaGrafica="Pase el cursor sobre una barra para ver qué entidades incluye."
          grafica={
            d.resumen ? (
              <BarrasRotuladas
                ariaLabel="Entidades por nivel de consolidación"
                filas={[
                  ...d.porNivel.map((g) => ({
                    id: g.nivel,
                    etiqueta: g.nivel,
                    sub: g.rango,
                    valor: g.entidades.length,
                    color: ESCALA_PORCENTAJE.colores[g.i],
                    enfasis: g.i >= 3,
                    detalle: g.entidades.join(', ') || 'Ninguna entidad',
                  })),
                  { id: 'si', etiqueta: 'Sin información', valor: d.sinInfo.length, color: '', rayado: true, detalle: d.sinInfo.join(', ') || 'Ninguna entidad' },
                ]}
              />
            ) : (
              <Esqueleto />
            )
          }
          tabla={
            <DataTable
              caption="Entidades por nivel de consolidación"
              filas={[...d.porNivel, { nivel: 'S/I', rango: 'Sin información', i: -1, entidades: d.sinInfo }]}
              columnas={[
                { key: 'n', label: 'Nivel', render: (f) => <span className="font-bold">{f.nivel}</span> },
                { key: 'r', label: 'Rango', render: (f) => <span className="whitespace-nowrap">{f.rango}</span> },
                { key: 'c', label: 'Entidades', num: true, render: (f) => f.entidades.length },
                { key: 'e', label: 'Cuáles', render: (f) => <span className="text-xs text-gray-600">{f.entidades.join(', ') || '—'}</span> },
              ]}
            />
          }
        />

        <FilaDatos
          titulo="Entes con código de ética"
          cifra={codigos.isPending ? '…' : formatoPorcentaje(totalEntes ? (conCodigo / totalEntes) * 100 : null)}
          cifraTexto={`de los ${formatoNumero(totalEntes)} entes públicos obligados cuentan con código de ética`}
          descripcion="Respuesta registrada por las Secretarías Ejecutivas estatales para cada ente obligado por el artículo 16 de la LGRA."
          destino={{ to: ce.rutas.resultados, label: 'Abrir el tablero de códigos' }}
          tituloGrafica={`Situación de los ${formatoNumero(totalEntes)} entes públicos obligados`}
          grafica={
            codigos.data ? (
              <BarrasRotuladas
                ariaLabel="Entes obligados según cuenten con código de ética"
                anchoValor="6.5rem"
                filas={d.respuestas.map((r, i) => ({
                  id: r.id || 'pendiente',
                  etiqueta: r.label,
                  valor: r.n,
                  color: i === 0 ? '#1e5b4f' : CONTEXTO,
                  enfasis: i === 0,
                  secundario: formatoPorcentaje(totalEntes ? (r.n / totalEntes) * 100 : null),
                }))}
              />
            ) : (
              <Esqueleto />
            )
          }
          tabla={
            <DataTable
              caption="Entes obligados según cuenten con código de ética"
              filas={d.respuestas}
              columnas={[
                { key: 'r', label: 'Situación', render: (r) => r.label },
                { key: 'n', label: 'Entes', num: true, render: (r) => formatoNumero(r.n) },
                { key: 'p', label: '% del total', num: true, render: (r) => formatoPorcentaje(totalEntes ? (r.n / totalEntes) * 100 : null) },
              ]}
            />
          }
        />

        <FilaDatos
          titulo="Sesiones públicas del SNA"
          cifra={sesiones.isPending ? '…' : formatoNumero(d.lista.length)}
          cifraTexto={`sesiones transmitidas${d.anios.length ? ` entre ${d.anios[d.anios.length - 1]} y ${d.anios[0]}` : ''}`}
          descripcion="Sesiones del Comité Coordinador y del Comité Rector del Sistema Nacional de Fiscalización, con enlace a su transmisión."
          destino={{ to: '/sesiones', label: 'Ver todas las sesiones' }}
          tituloGrafica="Sesiones públicas por año"
          notaGrafica={d.reciente ? `La más reciente: ${d.reciente.titulo}, ${fechaLarga(d.reciente.fecha)}.` : undefined}
          grafica={
            sesiones.data ? (
              <BarrasRotuladas
                ariaLabel="Sesiones públicas por año"
                filas={d.porAnio.map((g) => ({
                  id: String(g.anio),
                  etiqueta: String(g.anio),
                  valor: g.total,
                  color: '#5b5c60',
                  detalle: ORGANOS.map((o, i) => `${o.corto}: ${g.porOrgano[i]}`).join('; '),
                }))}
              />
            ) : (
              <Esqueleto />
            )
          }
          tabla={
            <DataTable
              caption="Sesiones públicas por año y órgano colegiado"
              filas={d.porAnio}
              columnas={[
                { key: 'a', label: 'Año', render: (f) => <span className="num font-bold">{f.anio}</span> },
                ...ORGANOS.map((o, i) => ({ key: o.id, label: o.corto, num: true, render: (f: (typeof d.porAnio)[number]) => f.porOrgano[i] })),
                { key: 't', label: 'Total', num: true, render: (f) => <span className="font-bold">{f.total}</span> },
              ]}
            />
          }
        />
      </div>
    </section>
  );
}
