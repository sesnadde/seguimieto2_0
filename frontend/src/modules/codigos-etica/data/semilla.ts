import { ENTIDADES, type Entidad } from '@/shared/data/entidades';
import { prng } from '@/shared/lib/mockStore';
import type { CodigoEtica, EnteConfirmado, EstadoProceso, Institucion, Poder } from '../types';

/**
 * DATOS DE PRUEBA de Códigos de ética.
 *
 * El catálogo usa denominaciones genéricas de instituciones estatales (no
 * proviene de la base oficial) y los resultados se generan con un generador
 * determinista. Los enlaces apuntan al dominio reservado example.org para que
 * nunca se confundan con publicaciones reales.
 */

/** Nombre de la entidad tal como lo guarda la base de Códigos de ética. */
export function estadoCodigos(entidad: Entidad): string {
  return entidad.id === 'MICH' ? 'Michoacán de Ocampo' : entidad.geo;
}

const MUNICIPIO_CAPITAL: Record<string, string> = {
  AGS: 'Municipio de Aguascalientes', BC: 'Municipio de Mexicali', BCS: 'Municipio de La Paz', CAM: 'Municipio de Campeche',
  COAH: 'Municipio de Saltillo', COL: 'Municipio de Colima', CHIS: 'Municipio de Tuxtla Gutiérrez', CHIH: 'Municipio de Chihuahua',
  CDMX: 'Alcaldía Cuauhtémoc', DUR: 'Municipio de Durango', GTO: 'Municipio de Guanajuato', GRO: 'Municipio de Chilpancingo de los Bravo',
  HID: 'Municipio de Pachuca de Soto', JAL: 'Municipio de Guadalajara', MEX: 'Municipio de Toluca', MICH: 'Municipio de Morelia',
  MOR: 'Municipio de Cuernavaca', NAY: 'Municipio de Tepic', NL: 'Municipio de Monterrey', OAX: 'Municipio de Oaxaca de Juárez',
  PUE: 'Municipio de Puebla', QRO: 'Municipio de Querétaro', QROO: 'Municipio de Othón P. Blanco', SLP: 'Municipio de San Luis Potosí',
  SIN: 'Municipio de Culiacán', SON: 'Municipio de Hermosillo', TAB: 'Municipio de Centro', TAMPS: 'Municipio de Victoria',
  TLAX: 'Municipio de Tlaxcala', VER: 'Municipio de Xalapa', YUC: 'Municipio de Mérida', ZAC: 'Municipio de Zacatecas',
};

function catalogoGenerico(entidad: Entidad): [string, Poder][] {
  const ambito = entidad.id === 'CDMX' ? 'de la Ciudad de México' : 'del Estado';
  return [
    [`Secretaría de Gobierno`, 'Ejecutivo'],
    [`Secretaría de Finanzas`, 'Ejecutivo'],
    [`Secretaría de Educación`, 'Ejecutivo'],
    [`Secretaría de Salud`, 'Ejecutivo'],
    [`Secretaría de la Contraloría`, 'Ejecutivo'],
    [`Secretaría de Seguridad Pública`, 'Ejecutivo'],
    [`Secretaría de Desarrollo Económico`, 'Ejecutivo'],
    [`Congreso ${ambito}`, 'Legislativo'],
    [`Órgano Superior de Fiscalización ${ambito}`, 'Legislativo'],
    [`Tribunal Superior de Justicia ${ambito}`, 'Judicial'],
    [`Tribunal de Disciplina Judicial ${ambito}`, 'Judicial'],
    [`Fiscalía General ${ambito}`, 'Autonomo'],
    [`Instituto Electoral ${ambito}`, 'Autonomo'],
    [`Comisión de Derechos Humanos ${ambito}`, 'Autonomo'],
    [`Tribunal de Justicia Administrativa ${ambito}`, 'Autonomo'],
    [`Instituto de Transparencia ${ambito}`, 'Autonomo'],
    [`Secretaría Ejecutiva del Sistema ${entidad.id === 'CDMX' ? 'Local' : 'Estatal'} Anticorrupción`, 'Otro'],
    [MUNICIPIO_CAPITAL[entidad.id] ?? 'Municipio capital', 'Municipio'],
  ];
}

/** Entidades que aún no inician el proceso (sin información en los resultados). */
const SIN_INICIAR = new Set(['CDMX', 'OAX', 'GRO', 'CHIS', 'TAB']);
/** Entidades con captura en curso (proceso abierto, datos parciales). */
const EN_PROCESO = new Set(['PUE', 'NL', 'VER', 'SON']);

export interface BaseCodigos {
  version: 1;
  catalogo: Institucion[];
  entes: EnteConfirmado[];
  codigos: CodigoEtica[];
  procesos: EstadoProceso[];
}

function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function fechaAleatoria(r: () => number): string {
  const anio = 2019 + Math.floor(r() * 8); // 2019–2026
  const mes = 1 + Math.floor(r() * (anio === 2026 ? 11 : 12));
  const dia = 1 + Math.floor(r() * 28);
  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function generarBaseCodigos(): BaseCodigos {
  const base: BaseCodigos = { version: 1, catalogo: [], entes: [], codigos: [], procesos: [] };
  let idInstitucion = 1;

  for (const entidad of ENTIDADES) {
    const estado = estadoCodigos(entidad);
    const r = prng(1000 + Number(entidad.cve) * 7919);
    const catalogo = catalogoGenerico(entidad).map(([nombre, poder]) => ({ id: idInstitucion++, entidad_nombre: estado, nombre, poder_gobierno: poder }));
    base.catalogo.push(...catalogo);

    if (SIN_INICIAR.has(entidad.id)) continue;

    const enProceso = EN_PROCESO.has(entidad.id);
    catalogo.forEach((inst, i) => {
      const verificado = enProceso ? r() < 0.55 : r() < 0.9;
      base.entes.push({
        id: `${entidad.id.toLowerCase()}-${i + 1}`,
        estado,
        nombre: inst.nombre,
        poder_gobierno: inst.poder_gobierno,
        confirmado: verificado,
        verificado,
        institucion_id: inst.id,
        es_nueva: false,
      });
      if (!verificado) return;
      if (enProceso && r() < 0.45) return; // aún sin capturar

      const p = r();
      const cuenta = p < 0.68 ? 'Sí' : p < 0.9 ? 'No' : 'No se recibió información';
      const sí = cuenta === 'Sí';
      base.codigos.push({
        estado,
        nombre: inst.nombre,
        cuenta_codigo: cuenta,
        link: sí ? `https://example.org/muestra/${slug(entidad.nombre)}/${slug(inst.nombre)}` : '',
        fecha_publicacion: sí ? fechaAleatoria(r) : null,
        cumple_lineamientos: sí ? (r() < 0.74 ? 'Sí' : 'No') : '',
        num_instituciones: sí ? 1 + Math.floor(r() * (inst.poder_gobierno === 'Ejecutivo' ? 30 : 6)) : 0,
      });
    });

    base.procesos.push({
      estado,
      cerrado: !enProceso,
      folio: enProceso ? null : Math.floor(r() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0'),
      fecha_envio: enProceso ? null : `2026-${String(9 + Math.floor(r() * 2)).padStart(2, '0')}-${String(1 + Math.floor(r() * 27)).padStart(2, '0')}`,
    });
  }
  return base;
}
