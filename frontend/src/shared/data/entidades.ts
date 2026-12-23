/**
 * Catálogo único de entidades federativas.
 *
 * Cada aplicativo original nombraba a las entidades de forma distinta:
 *  - Captura SEAS usa claves cortas ('MEX', 'MICH') y "Michoacán".
 *  - Resultados SESEA usa "Estado de México" y el GeoJSON usa "México".
 *  - Códigos de ética guarda "Michoacán de Ocampo" en su base de datos.
 *
 * Este catálogo concilia todas esas variantes en un solo identificador (`id`,
 * la clave de la captura SEAS) para que los módulos puedan cruzar datos y
 * compartir el mismo mapa.
 */
export interface Entidad {
  /** Clave corta (la de la captura SEAS). Identificador canónico en la plataforma. */
  id: string;
  /** Clave geoestadística INEGI (01–32). */
  cve: string;
  /** Nombre de uso común en la plataforma. */
  nombre: string;
  /** Abreviatura para espacios reducidos. */
  abrev: string;
  /** Nombre de la entidad en el GeoJSON (`properties.name`). */
  geo: string;
  /** Otras formas en que aparece el nombre en las fuentes de datos. */
  alias: string[];
}

export const ENTIDADES: Entidad[] = [
  { id: 'AGS', cve: '01', nombre: 'Aguascalientes', abrev: 'Ags.', geo: 'Aguascalientes', alias: [] },
  { id: 'BC', cve: '02', nombre: 'Baja California', abrev: 'B.C.', geo: 'Baja California', alias: [] },
  { id: 'BCS', cve: '03', nombre: 'Baja California Sur', abrev: 'B.C.S.', geo: 'Baja California Sur', alias: [] },
  { id: 'CAM', cve: '04', nombre: 'Campeche', abrev: 'Camp.', geo: 'Campeche', alias: [] },
  { id: 'COAH', cve: '05', nombre: 'Coahuila', abrev: 'Coah.', geo: 'Coahuila', alias: ['Coahuila de Zaragoza'] },
  { id: 'COL', cve: '06', nombre: 'Colima', abrev: 'Col.', geo: 'Colima', alias: [] },
  { id: 'CHIS', cve: '07', nombre: 'Chiapas', abrev: 'Chis.', geo: 'Chiapas', alias: [] },
  { id: 'CHIH', cve: '08', nombre: 'Chihuahua', abrev: 'Chih.', geo: 'Chihuahua', alias: [] },
  { id: 'CDMX', cve: '09', nombre: 'Ciudad de México', abrev: 'CDMX', geo: 'Ciudad de México', alias: [] },
  { id: 'DUR', cve: '10', nombre: 'Durango', abrev: 'Dgo.', geo: 'Durango', alias: [] },
  { id: 'GTO', cve: '11', nombre: 'Guanajuato', abrev: 'Gto.', geo: 'Guanajuato', alias: [] },
  { id: 'GRO', cve: '12', nombre: 'Guerrero', abrev: 'Gro.', geo: 'Guerrero', alias: [] },
  { id: 'HID', cve: '13', nombre: 'Hidalgo', abrev: 'Hgo.', geo: 'Hidalgo', alias: [] },
  { id: 'JAL', cve: '14', nombre: 'Jalisco', abrev: 'Jal.', geo: 'Jalisco', alias: [] },
  { id: 'MEX', cve: '15', nombre: 'Estado de México', abrev: 'Méx.', geo: 'México', alias: ['México'] },
  { id: 'MICH', cve: '16', nombre: 'Michoacán', abrev: 'Mich.', geo: 'Michoacán', alias: ['Michoacán de Ocampo'] },
  { id: 'MOR', cve: '17', nombre: 'Morelos', abrev: 'Mor.', geo: 'Morelos', alias: [] },
  { id: 'NAY', cve: '18', nombre: 'Nayarit', abrev: 'Nay.', geo: 'Nayarit', alias: [] },
  { id: 'NL', cve: '19', nombre: 'Nuevo León', abrev: 'N.L.', geo: 'Nuevo León', alias: [] },
  { id: 'OAX', cve: '20', nombre: 'Oaxaca', abrev: 'Oax.', geo: 'Oaxaca', alias: [] },
  { id: 'PUE', cve: '21', nombre: 'Puebla', abrev: 'Pue.', geo: 'Puebla', alias: [] },
  { id: 'QRO', cve: '22', nombre: 'Querétaro', abrev: 'Qro.', geo: 'Querétaro', alias: [] },
  { id: 'QROO', cve: '23', nombre: 'Quintana Roo', abrev: 'Q. Roo', geo: 'Quintana Roo', alias: [] },
  { id: 'SLP', cve: '24', nombre: 'San Luis Potosí', abrev: 'S.L.P.', geo: 'San Luis Potosí', alias: [] },
  { id: 'SIN', cve: '25', nombre: 'Sinaloa', abrev: 'Sin.', geo: 'Sinaloa', alias: [] },
  { id: 'SON', cve: '26', nombre: 'Sonora', abrev: 'Son.', geo: 'Sonora', alias: [] },
  { id: 'TAB', cve: '27', nombre: 'Tabasco', abrev: 'Tab.', geo: 'Tabasco', alias: [] },
  { id: 'TAMPS', cve: '28', nombre: 'Tamaulipas', abrev: 'Tamps.', geo: 'Tamaulipas', alias: [] },
  { id: 'TLAX', cve: '29', nombre: 'Tlaxcala', abrev: 'Tlax.', geo: 'Tlaxcala', alias: [] },
  { id: 'VER', cve: '30', nombre: 'Veracruz', abrev: 'Ver.', geo: 'Veracruz', alias: ['Veracruz de Ignacio de la Llave'] },
  { id: 'YUC', cve: '31', nombre: 'Yucatán', abrev: 'Yuc.', geo: 'Yucatán', alias: [] },
  { id: 'ZAC', cve: '32', nombre: 'Zacatecas', abrev: 'Zac.', geo: 'Zacatecas', alias: [] },
];

const POR_ID = new Map(ENTIDADES.map((e) => [e.id, e]));

function clave(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const POR_NOMBRE = new Map<string, Entidad>();
for (const e of ENTIDADES) {
  for (const n of [e.nombre, e.geo, e.id, e.cve, ...e.alias]) POR_NOMBRE.set(clave(n), e);
}

export function entidadPorId(id: string | null | undefined): Entidad | undefined {
  return id ? POR_ID.get(id) : undefined;
}

/** Resuelve cualquier variante de nombre (con o sin acentos), clave o CVE. */
export function resolverEntidad(texto: string | number | null | undefined): Entidad | undefined {
  if (texto === null || texto === undefined) return undefined;
  const s = String(texto);
  return POR_ID.get(s) ?? POR_NOMBRE.get(clave(s)) ?? POR_NOMBRE.get(clave(s.padStart(2, '0')));
}

/** Entidades en orden alfabético por nombre de uso común. */
export const ENTIDADES_ORDENADAS = [...ENTIDADES].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
