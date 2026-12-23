import type { Estado } from '../types';

// DATOS DE PRUEBA: titulares y correos genéricos (dominio reservado example.org),
// claramente identificables; en la etapa de backend vienen de la tabla `estados`.
export const ESTADOS: Estado[] = [
  { id: 'AGS',  nombre: 'Aguascalientes',    abrev: 'Ags.',  titular: 'Titular de prueba (Ags.)', correo: 'sesea.ags@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'BC',   nombre: 'Baja California',   abrev: 'B.C.', titular: 'Titular de prueba (B.C.)',  correo: 'sesea.bc@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'BCS',  nombre: 'Baja California Sur', abrev: 'B.C.S.', titular: 'Titular de prueba (B.C.S.)', correo: 'sesea.bcs@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'CAM',  nombre: 'Campeche',           abrev: 'Camp.', titular: 'Titular de prueba (Camp.)', correo: 'sesea.cam@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'CHIS', nombre: 'Chiapas',            abrev: 'Chis.', titular: 'Titular de prueba (Chis.)', correo: 'sesea.chis@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'CHIH', nombre: 'Chihuahua',          abrev: 'Chih.', titular: 'Titular de prueba (Chih.)',      correo: 'sesea.chih@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'CDMX', nombre: 'Ciudad de México',   abrev: 'CDMX', titular: 'Titular de prueba (CDMX)',     correo: 'sesea.cdmx@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'COAH', nombre: 'Coahuila',           abrev: 'Coah.', titular: 'Titular de prueba (Coah.)',  correo: 'sesea.coah@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'COL',  nombre: 'Colima',             abrev: 'Col.',  titular: 'Titular de prueba (Col.)',      correo: 'sesea.col@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'DUR',  nombre: 'Durango',            abrev: 'Dgo.', titular: 'Titular de prueba (Dgo.)',      correo: 'sesea.dur@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'MEX',  nombre: 'Estado de México',   abrev: 'Méx.', titular: 'Titular de prueba (Méx.)', correo: 'sesea.mex@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'GTO',  nombre: 'Guanajuato',         abrev: 'Gto.',  titular: 'Titular de prueba (Gto.)',   correo: 'sesea.gto@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'GRO',  nombre: 'Guerrero',           abrev: 'Gro.', titular: 'Titular de prueba (Gro.)',  correo: 'sesea.gro@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'HID',  nombre: 'Hidalgo',            abrev: 'Hgo.', titular: 'Titular de prueba (Hgo.)',  correo: 'sesea.hid@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'JAL',  nombre: 'Jalisco',            abrev: 'Jal.',  titular: 'Titular de prueba (Jal.)',  correo: 'sesea.jal@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'MICH', nombre: 'Michoacán',          abrev: 'Mich.', titular: 'Titular de prueba (Mich.)',    correo: 'sesea.mich@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'MOR',  nombre: 'Morelos',            abrev: 'Mor.', titular: 'Titular de prueba (Mor.)',    correo: 'sesea.mor@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'NAY',  nombre: 'Nayarit',            abrev: 'Nay.', titular: 'Titular de prueba (Nay.)',        correo: 'sesea.nay@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'NL',   nombre: 'Nuevo León',         abrev: 'N.L.', titular: 'Titular de prueba (N.L.)',     correo: 'sesea.nl@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'OAX',  nombre: 'Oaxaca',             abrev: 'Oax.', titular: 'Titular de prueba (Oax.)', correo: 'sesea.oax@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'PUE',  nombre: 'Puebla',             abrev: 'Pue.', titular: 'Titular de prueba (Pue.)',   correo: 'sesea.pue@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'QRO',  nombre: 'Querétaro',          abrev: 'Qro.', titular: 'Titular de prueba (Qro.)',    correo: 'sesea.qro@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'QROO', nombre: 'Quintana Roo',       abrev: 'Q.Roo.', titular: 'Titular de prueba (Q.Roo.)',      correo: 'sesea.qroo@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'SLP',  nombre: 'San Luis Potosí',    abrev: 'S.L.P.', titular: 'Titular de prueba (S.L.P.)', correo: 'sesea.slp@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'SIN',  nombre: 'Sinaloa',            abrev: 'Sin.',  titular: 'Titular de prueba (Sin.)', correo: 'sesea.sin@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'SON',  nombre: 'Sonora',             abrev: 'Son.', titular: 'Titular de prueba (Son.)',     correo: 'sesea.son@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'TAB',  nombre: 'Tabasco',            abrev: 'Tab.', titular: 'Titular de prueba (Tab.)', correo: 'sesea.tab@example.org', tieneCRSF: false, tieneCS: false },
  { id: 'TAMPS', nombre: 'Tamaulipas',        abrev: 'Tamps.', titular: 'Titular de prueba (Tamps.)', correo: 'sesea.tamps@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'TLAX', nombre: 'Tlaxcala',           abrev: 'Tlax.', titular: 'Titular de prueba (Tlax.)', correo: 'sesea.tlax@example.org', tieneCRSF: false, tieneCS: false },
  { id: 'VER',  nombre: 'Veracruz',           abrev: 'Ver.', titular: 'Titular de prueba (Ver.)',  correo: 'sesea.ver@example.org', tieneCRSF: true, tieneCS: true },
  { id: 'YUC',  nombre: 'Yucatán',            abrev: 'Yuc.', titular: 'Titular de prueba (Yuc.)',      correo: 'sesea.yuc@example.org', tieneCRSF: false, tieneCS: true },
  { id: 'ZAC',  nombre: 'Zacatecas',          abrev: 'Zac.', titular: 'Titular de prueba (Zac.)', correo: 'sesea.zac@example.org', tieneCRSF: false, tieneCS: true },
];

export function getEstado(id: string): Estado | undefined {
  return ESTADOS.find(e => e.id === id);
}
