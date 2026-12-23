import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileCheck2, ListChecks, RotateCcw, Send } from 'lucide-react';
import { IS_MOCK } from '@/config/env';
import { fechaLarga } from '@/shared/lib/format';
import { LoadError, Loading } from '@/shared/ui/AsyncStates';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Pill } from '@/shared/ui/Pill';
import { useToast } from '@/shared/ui/useToast';
import { acuseDeProceso, bootstrapCodigos, bootstrapInstituciones, obtenerProceso, reabrirProcesoPrueba } from '../service';
import type { EstadoProceso } from '../types';
import { descargarAcuse } from './acuse';
import { useContextoCaptura } from './contexto';

interface Resumen {
  entes: number;
  obligados: number;
  capturados: number;
  proceso: EstadoProceso | null;
}

/** Resumen del reporte de la entidad: avance de cada paso, estado del proceso y acuse. */
export default function InicioCodigosPage() {
  const { estado, entidad, sufijo, esAdmin } = useContextoCaptura();
  const { notify } = useToast();
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState<string | null>(null);

  // La página se vuelve a montar al cambiar de entidad (ver CapturaCodigosLayout),
  // por lo que la carga solo actualiza el estado después de responder el servicio.
  const cargar = useCallback(
    () =>
      Promise.all([bootstrapInstituciones(estado), bootstrapCodigos(estado), obtenerProceso(estado)])
        .then(([inst, cod, proceso]) => {
          setError(null);
          setResumen({
            entes: inst.entes.length,
            obligados: inst.entes.filter((e) => e.verificado).length,
            capturados: cod.instituciones.filter((i) => Object.values(cod.datos).some((d) => d.nombre === i.nombre)).length,
            proceso,
          });
        })
        .catch((e: Error) => setError(e.message)),
    [estado],
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (error) return <LoadError compact message={error} onRetry={() => {
          setError(null);
          cargar();
        }} />;
  if (!resumen) return <Loading compact label="Cargando el resumen…" />;

  const cerrado = !!resumen.proceso?.cerrado;
  const avanceCodigos = resumen.obligados ? Math.round((resumen.capturados / resumen.obligados) * 100) : 0;

  const pasos = [
    {
      n: 1,
      icon: ListChecks,
      titulo: 'Verificación de entes públicos',
      texto: `${resumen.obligados} de ${resumen.entes} entes marcados como obligados a emitir un código de ética.`,
      to: `instituciones${sufijo}`,
      hecho: resumen.obligados > 0,
    },
    {
      n: 2,
      icon: ClipboardCheck,
      titulo: 'Verificación de códigos de ética',
      texto: `${resumen.capturados} de ${resumen.obligados} códigos registrados.`,
      to: `codigos${sufijo}`,
      hecho: resumen.obligados > 0 && resumen.capturados === resumen.obligados,
      avance: avanceCodigos,
    },
    {
      n: 3,
      icon: Send,
      titulo: 'Envío y acuse',
      texto: cerrado ? 'Información enviada; el proceso está cerrado.' : 'Al enviar se genera el acuse y se cierra el proceso de la entidad.',
      to: `codigos${sufijo}`,
      hecho: cerrado,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{entidad.nombre}</h1>
          <p className="mt-0.5 text-sm font-semibold text-gray-700">{esAdmin ? 'Consulta de administración' : 'Reporte de la entidad'}</p>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            Seguimiento a la emisión de códigos de ética por los entes públicos obligados (art. 16 de la LGRA). Lo capturado se refleja en el tablero público de
            resultados.
          </p>
        </div>
        <Pill tone={cerrado ? 'good' : 'warning'}>{cerrado ? 'Proceso enviado y cerrado' : 'Proceso abierto'}</Pill>
      </header>

      {cerrado && resumen.proceso && (
        <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <CheckCircle2 size={28} className="shrink-0 text-verde-700" aria-hidden />
          <div className="flex-1 text-sm text-gray-700">
            <p className="font-bold text-gray-900">Información enviada</p>
            <p>
              Folio <b className="num">{resumen.proceso.folio ?? '—'}</b>
              {resumen.proceso.fecha_envio && <> · {fechaLarga(resumen.proceso.fecha_envio)}</>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              icon={<FileCheck2 size={15} aria-hidden />}
              onClick={async () => {
                const a = await acuseDeProceso(estado);
                if (a) descargarAcuse(a);
                else notify({ type: 'info', message: 'El acuse se descarga desde el almacenamiento institucional al conectar el backend.' });
              }}
            >
              Descargar acuse
            </Button>
            {IS_MOCK && (
              <Button
                variant="tertiary"
                icon={<RotateCcw size={15} aria-hidden />}
                onClick={async () => {
                  await reabrirProcesoPrueba(estado);
                  notify({ type: 'info', message: 'Proceso reabierto (solo en datos de prueba).' });
                  cargar();
                }}
                title="Disponible solo con datos de prueba, para volver a recorrer el flujo"
              >
                Reabrir (datos de prueba)
              </Button>
            )}
          </div>
        </section>
      )}

      <ol className="grid gap-4 md:grid-cols-3">
        {pasos.map((p) => (
          <li key={p.n} className="card flex flex-col p-5">
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${p.hecho ? 'bg-verde-50 text-verde-700' : 'bg-gray-100 text-gray-600'}`}>
                <p.icon size={20} aria-hidden />
              </span>
              {p.hecho && <Pill tone="good">Completo</Pill>}
            </div>
            <h2 className="mt-4 font-extrabold text-gray-900">
              <span className="num text-gray-500">{p.n}.</span> {p.titulo}
            </h2>
            <p className="mt-1 flex-1 text-sm text-gray-600">{p.texto}</p>
            {p.avance !== undefined && (
              <div className="mt-3">
                <ProgressBar value={p.avance} size="sm" label={`Avance del paso ${p.n}`} />
              </div>
            )}
            <Link to={p.to} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-vino-800 hover:underline">
              {cerrado ? 'Consultar' : 'Ir al paso'} <ArrowRight size={14} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>

      {!cerrado && (
        <div className="flex justify-end">
          <ButtonLink to={resumen.obligados ? `codigos${sufijo}` : `instituciones${sufijo}`} icon={<ArrowRight size={15} aria-hidden />}>
            {resumen.obligados ? 'Continuar con los códigos' : 'Comenzar la verificación'}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
