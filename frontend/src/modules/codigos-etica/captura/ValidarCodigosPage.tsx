import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Download, FileCheck2, Pencil, Save, Send } from 'lucide-react';
import { claveNombre, normalizarBusqueda } from '@/shared/lib/text';
import { LoadError, Loading } from '@/shared/ui/AsyncStates';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ChoiceGroup } from '@/shared/ui/ChoiceGroup';
import { EmptyState, Pagination, SearchField } from '@/shared/ui/Controls';
import { paginar } from '@/shared/lib/paginacion';
import { TextInput } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';
import { Pill } from '@/shared/ui/Pill';
import { useToast } from '@/shared/ui/useToast';
import { bootstrapCodigos, descargarCodigosCsv, enviarValidacion, ErrorCodigos, guardarCodigos } from '../service';
import type { AcuseEnvio, CodigoEtica, RespuestaCuenta, RespuestaCumple } from '../types';
import { descargarAcuse } from './acuse';
import { useContextoCaptura } from './contexto';
import { AvisoCerrado, PREGUNTA_CUMPLE, PREGUNTA_NUM } from './comunes';

interface Tarjeta {
  clave: string;
  nombre: string;
  poder: string;
  cuenta: RespuestaCuenta | '';
  link: string;
  fecha: string;
  cumple: RespuestaCumple | '';
  num: string;
  /** Ya tiene registro guardado («Código validado»). */
  guardada: boolean;
  editando: boolean;
  errores: string[];
}

function faltantes(t: Tarjeta): string[] {
  if (t.cuenta !== 'Sí') return [];
  const f: string[] = [];
  if (!t.link.trim()) f.push('Enlace');
  if (!t.fecha) f.push('Fecha de publicación');
  if (!t.cumple) f.push('¿Cumple lineamientos?');
  if (!t.num || parseInt(t.num, 10) === 0) f.push('Número de instituciones destinatarias');
  return f;
}

function aRegistro(t: Tarjeta): Omit<CodigoEtica, 'estado'> {
  return { nombre: t.nombre, cuenta_codigo: t.cuenta, link: t.link.trim(), fecha_publicacion: t.fecha || null, cumple_lineamientos: t.cumple, num_instituciones: parseInt(t.num, 10) || 0 };
}

const POR_PAGINA = 10;

/**
 * Paso 2 · Verificación de códigos de ética (origen: validar_codigos.html).
 * Cada tarjeta corresponde a un ente marcado como obligado. Se conserva:
 * edición por tarjeta, campos dependientes de «¿Cuenta con código?»,
 * validaciones, guardado individual y en lote, descarga CSV, y el envío final
 * que cierra el proceso y genera el acuse.
 */
export default function ValidarCodigosPage() {
  const { estado, sufijo } = useContextoCaptura();
  const { notify } = useToast();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([]);
  const [cerrado, setCerrado] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [guardando, setGuardando] = useState<string | null>(null);
  const [confirmarEnvio, setConfirmarEnvio] = useState(false);
  const [pendientesEnvio, setPendientesEnvio] = useState<string[] | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [acuse, setAcuse] = useState<AcuseEnvio | null>(null);

  // Carga inicial: el estado se actualiza solo con la respuesta del servicio.
  // `recargar` muestra el indicador de carga (reintentos y recarga tras guardar).
  const cargar = useCallback(
    () =>
      bootstrapCodigos(estado)
        .then((r) => {
          setError(null);
          setCerrado(r.cerrado);
          setTarjetas(
            r.instituciones.map((inst) => {
              const clave = claveNombre(inst.nombre);
              const g = r.datos[clave];
              return {
                clave,
                nombre: inst.nombre,
                poder: inst.poderGobierno,
                cuenta: g?.cuenta_codigo ?? '',
                link: g?.link ?? '',
                fecha: g?.fecha_publicacion ?? '',
                cumple: g?.cumple_lineamientos ?? '',
                num: String(g?.num_instituciones ?? 0),
                guardada: !!g,
                editando: false,
                errores: [],
              };
            }),
          );
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setCargando(false)),
    [estado],
  );

  const recargar = useCallback(() => {
    setCargando(true);
    setError(null);
    return cargar();
  }, [cargar]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtradas = useMemo(() => {
    const q = normalizarBusqueda(busqueda);
    return q ? tarjetas.filter((t) => normalizarBusqueda(t.nombre).includes(q)) : tarjetas;
  }, [tarjetas, busqueda]);
  const { visibles, totalPaginas, pagina: paginaReal } = paginar(filtradas, pagina, POR_PAGINA);

  const cambiar = (clave: string, cambios: Partial<Tarjeta>) =>
    setTarjetas((prev) =>
      prev.map((t) => {
        if (t.clave !== clave) return t;
        const n = { ...t, ...cambios, errores: [] };
        // Respuesta negativa: se limpian y bloquean los campos dependientes
        if (cambios.cuenta && cambios.cuenta !== 'Sí') Object.assign(n, { link: '', fecha: '', cumple: '', num: '0' });
        return n;
      }),
    );

  const guardarUna = async (t: Tarjeta) => {
    const f = faltantes(t);
    if (f.length) {
      setTarjetas((prev) => prev.map((x) => (x.clave === t.clave ? { ...x, errores: f } : x)));
      notify({ type: 'warning', message: `Complete los campos obligatorios de «${t.nombre}».` });
      return;
    }
    setGuardando(t.clave);
    try {
      await guardarCodigos(estado, [aRegistro(t)]);
      setTarjetas((prev) => prev.map((x) => (x.clave === t.clave ? { ...x, guardada: true, editando: false } : x)));
      notify({ type: 'success', message: `«${t.nombre}» guardada correctamente.` });
    } catch (e) {
      notify({ type: 'error', message: `No se pudo guardar: ${(e as Error).message}` });
    } finally {
      setGuardando(null);
    }
  };

  const guardarTodo = async () => {
    if (!tarjetas.length) {
      notify({ type: 'warning', message: 'No hay información que guardar.' });
      return;
    }
    const conErrores = tarjetas.map((t) => ({ ...t, errores: faltantes(t) }));
    const n = conErrores.filter((t) => t.errores.length).length;
    if (n) {
      setTarjetas(conErrores);
      notify({ type: 'warning', message: `Corrija los campos obligatorios de ${n} institución${n === 1 ? '' : 'es'} antes de guardar.` });
      return;
    }
    setGuardando('*');
    try {
      await guardarCodigos(estado, tarjetas.map(aRegistro));
      setTarjetas((prev) => prev.map((t) => ({ ...t, guardada: true, editando: false })));
      notify({ type: 'success', message: 'Información guardada correctamente.' });
    } catch (e) {
      notify({ type: 'error', message: `No se pudo guardar la información: ${(e as Error).message}` });
    } finally {
      setGuardando(null);
    }
  };

  const solicitarEnvio = () => {
    const sinGuardar = tarjetas.filter((t) => !t.guardada || t.editando).map((t) => t.nombre);
    if (sinGuardar.length) {
      setPendientesEnvio(sinGuardar);
      return;
    }
    setConfirmarEnvio(true);
  };

  const enviar = async () => {
    setConfirmarEnvio(false);
    setEnviando(true);
    try {
      const a = await enviarValidacion(estado);
      setAcuse(a);
      setCerrado(true);
      setTarjetas((prev) => prev.map((t) => ({ ...t, editando: false })));
    } catch (e) {
      notify({ type: 'error', message: e instanceof ErrorCodigos ? e.message : 'Error al enviar la información.' });
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <Loading compact label="Cargando códigos de ética…" />;
  if (error) return <LoadError compact message={error} onRetry={recargar} />;

  const guardadas = tarjetas.filter((t) => t.guardada && !t.editando).length;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900">
          <span className="num text-gray-500">2.</span> Verificación de códigos de ética
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Registre, para cada ente obligado, si cuenta con un código de ética publicado y sus datos. Use «Editar» en cada tarjeta y guarde al terminar; para enviar,
          todas las tarjetas deben estar guardadas.
        </p>
      </header>

      {cerrado && <AvisoCerrado />}

      {tarjetas.length === 0 ? (
        <EmptyState title="No hay instituciones confirmadas">
          Marque al menos un ente como obligado en el{' '}
          <Link to={`../instituciones${sufijo}`} className="font-semibold text-vino-800 underline">
            paso 1
          </Link>
          .
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchField
              value={busqueda}
              onChange={(v) => {
                setBusqueda(v);
                setPagina(1);
              }}
              placeholder="Buscar institución"
              label="Buscar institución"
              className="sm:w-80"
            />
            <p className="text-sm text-gray-700">
              <b className="num">{guardadas}</b> de <span className="num">{tarjetas.length}</span> instituciones guardadas
            </p>
          </div>

          <ul className="flex flex-col gap-3">
            {visibles.map((t) => {
              const editable = t.editando && !cerrado;
              const dependientes = editable && t.cuenta === 'Sí';
              return (
                <li key={t.clave} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-extrabold text-gray-900">{t.nombre}</h2>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <Pill tone={t.guardada && !t.editando ? 'good' : t.editando ? 'warning' : 'neutral'}>
                          {t.guardada && !t.editando ? 'Guardada' : t.editando ? 'En edición' : 'Sin capturar'}
                        </Pill>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!t.editando && (
                        <Button variant="secondary" size="sm" icon={<Pencil size={14} aria-hidden />} disabled={cerrado} onClick={() => cambiar(t.clave, { editando: true })}>
                          Editar
                        </Button>
                      )}
                      {t.editando && (
                        <Button size="sm" icon={<Save size={14} aria-hidden />} loading={guardando === t.clave} onClick={() => guardarUna(t)} disabled={cerrado}>
                          Guardar
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <ChoiceGroup<RespuestaCuenta>
                        label="¿Cuenta con un código de ética publicado?"
                        value={t.cuenta || null}
                        onChange={(v) => cambiar(t.clave, { cuenta: v })}
                        choices={[{ value: 'Sí', label: 'Sí' }, { value: 'No', label: 'No', negativa: true }, { value: 'No se recibió información', label: 'No se recibió información', negativa: true }]}
                        disabled={!editable}
                        sinIndicadorOpcional
                      />
                    </div>
                    <TextInput
                      label="Enlace al sitio web oficial"
                      type="url"
                      placeholder="https://…"
                      value={t.link}
                      onChange={(e) => cambiar(t.clave, { link: e.target.value })}
                      disabled={!dependientes}
                      required={t.cuenta === 'Sí'}
                      error={t.errores.includes('Enlace') ? 'Campo obligatorio' : undefined}
                    />
                    <TextInput
                      label="Fecha de publicación"
                      type="date"
                      value={t.fecha}
                      onChange={(e) => cambiar(t.clave, { fecha: e.target.value })}
                      disabled={!dependientes}
                      required={t.cuenta === 'Sí'}
                      error={t.errores.includes('Fecha de publicación') ? 'Campo obligatorio' : undefined}
                    />
                    <div className="md:col-span-2">
                      <ChoiceGroup<RespuestaCumple>
                        label={PREGUNTA_CUMPLE}
                        value={t.cumple || null}
                        onChange={(v) => cambiar(t.clave, { cumple: v })}
                        choices={[{ value: 'Sí', label: 'Sí' }, { value: 'No', label: 'No', negativa: true }]}
                        disabled={!dependientes}
                        required={t.cuenta === 'Sí'}
                        error={t.errores.includes('¿Cumple lineamientos?') ? 'Seleccione una opción' : undefined}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <TextInput
                        label={PREGUNTA_NUM}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={t.num}
                        onChange={(e) => cambiar(t.clave, { num: e.target.value })}
                        disabled={!dependientes}
                        required={t.cuenta === 'Sí'}
                        className="max-w-[10rem]"
                        error={t.errores.includes('Número de instituciones destinatarias') ? 'Debe ser mayor que cero' : undefined}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <Pagination pagina={paginaReal} totalPaginas={totalPaginas} total={filtradas.length} porPagina={POR_PAGINA} onPagina={setPagina} sustantivo={['institución', 'instituciones']} />
        </>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
        <ButtonLink to={`../instituciones${sufijo}`} variant="tertiary" size="sm" icon={<ArrowLeft size={15} aria-hidden />}>
          Entes públicos
        </ButtonLink>
        <Button
          variant="secondary"
          size="sm"
          icon={<Download size={15} aria-hidden />}
          onClick={() => descargarCodigosCsv(estado, tarjetas.map((t) => ({ estado, ...aRegistro(t) })))}
          disabled={!tarjetas.length}
        >
          Descargar códigos
        </Button>
        <div className="flex-1" />
        <Button variant="secondary" icon={<Save size={15} aria-hidden />} onClick={guardarTodo} loading={guardando === '*'} disabled={cerrado || !tarjetas.length}>
          Guardar todo
        </Button>
        <Button icon={<Send size={15} aria-hidden />} onClick={solicitarEnvio} loading={enviando} disabled={cerrado || !tarjetas.length}>
          Enviar información
        </Button>
      </div>

      {/* Tarjetas pendientes de guardar */}
      <Modal open={!!pendientesEnvio} onClose={() => setPendientesEnvio(null)} title="Información pendiente de guardar" footer={<Button onClick={() => setPendientesEnvio(null)}>Entendido</Button>}>
        <p className="text-sm text-gray-700">Debe guardar toda la información antes de enviar. Instituciones pendientes:</p>
        <ul className="mt-3 max-h-64 list-disc overflow-y-auto pl-5 text-sm text-gray-800">
          {pendientesEnvio?.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Modal>

      {/* Confirmación de envío */}
      <Modal
        open={confirmarEnvio}
        onClose={() => setConfirmarEnvio(false)}
        title="Confirmación de envío"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmarEnvio(false)}>
              Cancelar
            </Button>
            <Button icon={<Send size={15} aria-hidden />} onClick={enviar}>
              Enviar información
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-700">Al enviar la información:</p>
        <ul className="mt-2 list-disc pl-5 text-sm text-gray-800">
          <li>
            Se generará un <b>acuse</b>.
          </li>
          <li>
            No podrá <b>editar nuevamente</b>.
          </li>
          <li>Los entes obligados sin captura se registrarán como «No se recibió información».</li>
        </ul>
      </Modal>

      {/* Envío exitoso */}
      <Modal
        open={!!acuse}
        onClose={() => setAcuse(null)}
        title="Información enviada correctamente"
        footer={
          <>
            <ButtonLink to={`..${sufijo}`} variant="secondary" onClick={() => setAcuse(null)}>
              Ir al resumen
            </ButtonLink>
            <Button icon={<FileCheck2 size={15} aria-hidden />} onClick={() => acuse && descargarAcuse(acuse)}>
              Descargar acuse
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-verde-700" aria-hidden />
          <div className="text-sm text-gray-700">
            <p>Su reporte ha sido enviado y el proceso ha quedado formalmente cerrado.</p>
            {acuse && (
              <p className="mt-2">
                Folio: <b className="num text-gray-900">{acuse.folio}</b>
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
