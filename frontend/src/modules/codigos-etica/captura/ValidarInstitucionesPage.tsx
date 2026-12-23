import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownAZ, ArrowRight, ArrowUpAZ, Check, Download, Lock, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { claveNombre, limpiarNombre, normalizarBusqueda } from '@/shared/lib/text';
import { LoadError, Loading } from '@/shared/ui/AsyncStates';
import { Button } from '@/shared/ui/Button';
import { EmptyState, FilterTabs, Pagination, SearchField } from '@/shared/ui/Controls';
import { paginar } from '@/shared/lib/paginacion';
import { ConfirmModal } from '@/shared/ui/Modal';
import { Pill } from '@/shared/ui/Pill';
import { useToast } from '@/shared/ui/useToast';
import { bootstrapInstituciones, descargarInstitucionesCsv, ErrorCodigos, guardarVerificacion, hayEntesVerificados } from '../service';
import { PODERES, type EnteConfirmado } from '../types';
import { useContextoCaptura } from './contexto';
import { AvisoCerrado } from './comunes';

interface Fila {
  id: string;
  nombre: string;
  /** Nombre tal como vino de la base: llave para detectar renombres. */
  nombreOriginal: string;
  poderGobierno: string;
  confirmado: boolean;
  verificado: boolean;
  eliminado: boolean;
  editando: boolean;
}

type Orden = 'original' | 'az' | 'za';
const TODOS = 'TODOS';

function aFila(e: EnteConfirmado): Fila {
  return { id: e.id, nombre: e.nombre, nombreOriginal: e.nombre, poderGobierno: String(e.poder_gobierno), confirmado: !!e.confirmado, verificado: !!e.verificado, eliminado: false, editando: false };
}

/**
 * Paso 1 · Verificación de entes públicos (origen: validar_instituciones.html).
 * Conserva: pestañas por poder, búsqueda sin acentos, orden A→Z/Z→A,
 * paginación, edición de nombre, marca de obligado, eliminación al guardar,
 * altas por poder, descarga CSV y paso a la verificación de códigos.
 */
export default function ValidarInstitucionesPage() {
  const { estado, sufijo } = useContextoCaptura();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filas, setFilas] = useState<Fila[]>([]);
  const [estatus, setEstatus] = useState<Set<string>>(new Set());
  const [cerrado, setCerrado] = useState(false);
  const [pendientes, setPendientes] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [avanzando, setAvanzando] = useState(false);

  const [poder, setPoder] = useState<string>(TODOS);
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('original');
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(10);
  const [porEliminar, setPorEliminar] = useState<Fila | null>(null);

  // Carga inicial: el estado se actualiza solo con la respuesta del servicio.
  // `recargar` muestra el indicador de carga (reintentos y recarga tras guardar).
  const cargar = useCallback(
    () =>
      bootstrapInstituciones(estado)
        .then((r) => {
          setError(null);
          setFilas(r.entes.map(aFila));
          setEstatus(new Set(r.estatus));
          setCerrado(r.cerrado);
          setPendientes(false);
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

  // Aviso del navegador si se intenta salir con cambios sin guardar
  useEffect(() => {
    if (!pendientes) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', aviso);
    return () => window.removeEventListener('beforeunload', aviso);
  }, [pendientes]);

  const activas = filas.filter((f) => !f.eliminado);
  const coinciden = useMemo(() => {
    const q = normalizarBusqueda(busqueda);
    let lista = activas.filter((f) => (poder === TODOS || f.poderGobierno === poder) && (!q || normalizarBusqueda(f.nombre).includes(q)));
    if (orden !== 'original') {
      lista = [...lista].sort((a, b) => normalizarBusqueda(a.nombre).localeCompare(normalizarBusqueda(b.nombre)) * (orden === 'az' ? 1 : -1));
    }
    return lista;
  }, [activas, poder, busqueda, orden]);
  const { visibles, totalPaginas, pagina: paginaReal } = paginar(coinciden, pagina, porPagina);

  const actualizar = (id: string, cambios: Partial<Fila>) => {
    setFilas((prev) => prev.map((f) => (f.id === id ? { ...f, ...cambios } : f)));
    setPendientes(true);
  };

  const agregar = () => {
    if (poder === TODOS) {
      notify({ type: 'warning', message: 'Seleccione primero un tipo de poder para añadir la nueva entrada.' });
      return;
    }
    const nueva: Fila = { id: `nuevo_${Date.now()}`, nombre: '', nombreOriginal: '', poderGobierno: poder, confirmado: false, verificado: false, eliminado: false, editando: true };
    setFilas((prev) => [...prev, nueva]);
    setPendientes(true);
    setBusqueda('');
    setOrden('original');
    const total = activas.filter((f) => f.poderGobierno === poder).length + 1;
    setPagina(porPagina <= 0 ? 1 : Math.ceil(total / porPagina));
    setTimeout(() => document.getElementById(`ente-${nueva.id}`)?.focus(), 50);
  };

  const guardar = async () => {
    const payload = filas
      .filter((f) => !f.eliminado && limpiarNombre(f.nombre))
      .map((f) => ({ id: f.id, nombre: limpiarNombre(f.nombre), nombreOriginal: limpiarNombre(f.nombreOriginal), poderGobierno: f.poderGobierno, confirmado: f.confirmado || f.verificado, verificado: f.verificado }));
    const eliminados = filas.filter((f) => f.eliminado && !f.id.startsWith('nuevo_')).map((f) => f.id);
    if (!payload.length && !eliminados.length) {
      notify({ type: 'warning', message: 'No hay registros para guardar.' });
      return;
    }
    setGuardando(true);
    try {
      await guardarVerificacion(estado, payload, eliminados);
      notify({ type: 'success', message: 'Información guardada correctamente.' });
      await recargar(); // refleja el estado real de la base (renombres y eliminaciones)
    } catch (e) {
      notify({ type: 'error', message: e instanceof ErrorCodigos ? e.message : 'Error al guardar.' });
    } finally {
      setGuardando(false);
    }
  };

  const irACodigos = async () => {
    if (pendientes) {
      notify({ type: 'warning', message: 'Guarde la información antes de continuar.' });
      return;
    }
    setAvanzando(true);
    try {
      if (!(await hayEntesVerificados(estado))) {
        notify({ type: 'warning', message: 'Primero marque como obligada al menos una institución.' });
        return;
      }
      navigate(`../codigos${sufijo}`);
    } finally {
      setAvanzando(false);
    }
  };

  if (cargando) return <Loading compact label="Cargando instituciones…" />;
  if (error) return <LoadError compact message={error} onRetry={recargar} />;

  const verificadas = activas.filter((f) => f.verificado).length;
  const conteoPoder = (p: string) => activas.filter((f) => p === TODOS || f.poderGobierno === p).length;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-gray-900">
          <span className="num text-gray-500">1.</span> Verificación de entes públicos
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Indique qué entes públicos se encuentran obligados a <b>emitir</b> un código de ética según el artículo 16 de la Ley General de Responsabilidades
          Administrativas. Puede corregir nombres, añadir entes faltantes y eliminar los que no correspondan; los cambios se aplican al guardar.
        </p>
      </header>

      {cerrado && <AvisoCerrado />}

      <div className="card flex flex-col gap-4 p-4">
        <FilterTabs
          label="Poder de gobierno"
          value={poder}
          onChange={(v) => {
            setPoder(v);
            setPagina(1);
          }}
          options={[...PODERES.map((p) => ({ value: p.id as string, label: p.label, count: conteoPoder(p.id) })), { value: TODOS, label: 'Mostrar todos', count: conteoPoder(TODOS) }]}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchField
            value={busqueda}
            onChange={(v) => {
              setBusqueda(v);
              setPagina(1);
            }}
            placeholder="Buscar institución"
            label="Buscar institución"
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="sm"
            icon={orden === 'za' ? <ArrowUpAZ size={15} aria-hidden /> : <ArrowDownAZ size={15} aria-hidden />}
            onClick={() => setOrden((o) => (o === 'az' ? 'za' : 'az'))}
            aria-label="Cambiar orden alfabético"
          >
            {orden === 'za' ? 'Z→A' : 'A→Z'}
          </Button>
          {busqueda && <span className="text-sm text-gray-600">{coinciden.length} resultado{coinciden.length === 1 ? '' : 's'}</span>}
        </div>
      </div>

      <p className="text-sm text-gray-700">
        <b className="num">{verificadas}</b> de <span className="num">{activas.length}</span> entes marcados como obligados
        {pendientes && <span className="ml-2 font-semibold text-ocre-800">· Cambios sin guardar</span>}
      </p>

      {visibles.length === 0 ? (
        <EmptyState title="Sin instituciones">No hay instituciones que coincidan con el filtro seleccionado.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {visibles.map((f) => {
            const validado = estatus.has(claveNombre(f.nombreOriginal || f.nombre));
            return (
              <li key={f.id} className={`card p-4 transition-colors ${f.verificado ? 'bg-verde-50/40' : ''}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={validado ? 'good' : 'neutral'}>{validado ? 'Código validado' : 'Pendiente de verificación'}</Pill>
                  <Pill tone="info">{PODERES.find((p) => p.id === f.poderGobierno)?.label ?? f.poderGobierno}</Pill>
                </div>
                <label htmlFor={`ente-${f.id}`} className="mt-3 block text-xs text-gray-600">
                  ¿Este ente público se encuentra obligado a <b>emitir</b> un código de ética según el art. 16 de la LGRA?
                </label>
                <div className="mt-1.5 flex flex-col gap-2 md:flex-row md:items-center">
                  <input
                    id={`ente-${f.id}`}
                    value={f.nombre}
                    readOnly={!f.editando || cerrado}
                    disabled={cerrado}
                    onChange={(e) => actualizar(f.id, { nombre: e.target.value })}
                    placeholder="Nombre de la institución"
                    className={`input-base flex-1 ${!f.editando ? 'border-transparent bg-transparent px-0 font-semibold text-gray-900' : ''}`}
                  />
                  <div className="flex flex-wrap gap-2">
                    {!f.editando && (
                      <Button variant="tertiary" size="sm" icon={<Pencil size={14} aria-hidden />} disabled={cerrado} onClick={() => actualizar(f.id, { editando: true })}>
                        Editar
                      </Button>
                    )}
                    <Button
                      variant={f.verificado ? 'primary' : 'secondary'}
                      size="sm"
                      icon={f.verificado ? <Check size={14} aria-hidden /> : undefined}
                      aria-pressed={f.verificado}
                      disabled={cerrado}
                      onClick={() => actualizar(f.id, { verificado: !f.verificado })}
                      className={f.verificado ? '!bg-verde-700 hover:!bg-verde-800' : ''}
                    >
                      {f.verificado ? 'Verificado (obligado)' : 'Confirmar'}
                    </Button>
                    <Button variant="tertiary" size="sm" icon={<Trash2 size={14} aria-hidden />} disabled={cerrado} onClick={() => setPorEliminar(f)} className="text-red-700 hover:bg-red-50">
                      Eliminar
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Pagination
        pagina={paginaReal}
        totalPaginas={totalPaginas}
        total={coinciden.length}
        porPagina={porPagina}
        onPagina={setPagina}
        onPorPagina={(n) => {
          setPorPagina(n);
          setPagina(1);
        }}
        sustantivo={['institución', 'instituciones']}
      />

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
        <Button variant="secondary" size="sm" icon={<Plus size={15} aria-hidden />} onClick={agregar} disabled={cerrado}>
          Añadir nueva entrada
        </Button>
        <Button variant="secondary" size="sm" icon={<Download size={15} aria-hidden />} onClick={() => descargarInstitucionesCsv(estado, activas.map((f) => ({ ...filaAEnte(f, estado) })))}>
          Descargar instituciones
        </Button>
        <div className="flex-1" />
        <Button variant="secondary" icon={cerrado ? <Lock size={15} aria-hidden /> : <Save size={15} aria-hidden />} onClick={guardar} loading={guardando} disabled={cerrado || !pendientes}>
          Guardar verificación
        </Button>
        <Button icon={<ArrowRight size={15} aria-hidden />} onClick={irACodigos} loading={avanzando}>
          Verificar códigos de ética
        </Button>
      </div>

      <ConfirmModal
        open={!!porEliminar}
        onClose={() => setPorEliminar(null)}
        onConfirm={() => {
          if (porEliminar) actualizar(porEliminar.id, { eliminado: true, verificado: false, confirmado: false });
          setPorEliminar(null);
        }}
        title="Eliminar institución"
        message={
          <>
            ¿Eliminar «{porEliminar?.nombre || 'nueva entrada'}» de la lista? El registro se borrará de forma permanente al guardar la verificación, junto con su código de ética si
            ya estaba capturado.
          </>
        }
        confirmLabel="Eliminar"
        confirmVariant="danger"
      />
    </div>
  );
}

function filaAEnte(f: Fila, estado: string): EnteConfirmado {
  return { id: f.id, estado, nombre: f.nombre, poder_gobierno: f.poderGobierno, confirmado: f.confirmado || f.verificado, verificado: f.verificado, institucion_id: null, es_nueva: f.id.startsWith('nuevo_') };
}
