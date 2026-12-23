import { IS_MOCK } from '@/config/env';
import { SITE } from '@/config/site';
import { descargarArchivo } from '@/shared/lib/csv';
import type { AcuseEnvio } from '../types';

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Acuse de envío. En el aplicativo original el servidor genera un PDF
 * (ReportLab) y lo guarda en el bucket «acuses». En modo de prueba se genera
 * un documento HTML imprimible con los mismos datos y una marca visible de
 * «documento de prueba»; desde el navegador puede guardarse como PDF.
 */
function documentoAcuse(a: AcuseEnvio): string {
  const fecha = a.fecha ? new Date(a.fecha).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' }) : '';
  const filas = a.detalle
    .map(
      (d, i) =>
        `<tr><td>${i + 1}</td><td>${esc(d.nombre)}</td><td>${esc(d.cuenta_codigo || '—')}</td><td>${d.link ? esc(d.link) : '—'}</td><td class="n">${d.num_instituciones || '—'}</td></tr>`,
    )
    .join('');
  return `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><title>Acuse ${esc(a.folio)} · ${esc(a.estado)}</title>
<style>
  body{font-family:"Noto Sans","Segoe UI",system-ui,sans-serif;color:#161a1d;margin:0;padding:40px;}
  .marca{border:2px dashed #a57f2c;background:#fbf6e9;color:#5c4614;padding:10px 14px;border-radius:8px;font-weight:700;margin-bottom:24px}
  header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #9b2247;padding-bottom:16px}
  h1{font-size:20px;margin:0 0 4px} p{margin:2px 0} .muted{color:#5b5c60;font-size:13px}
  .folio{text-align:right} .folio b{font-size:22px;color:#611232;letter-spacing:.06em}
  .resumen{display:flex;gap:24px;margin:20px 0} .resumen div{background:#f6f6f7;border-radius:8px;padding:10px 16px}
  .resumen b{display:block;font-size:22px}
  table{border-collapse:collapse;width:100%;font-size:12px} th,td{border-bottom:1px solid #e2e2e5;padding:6px 8px;text-align:left;vertical-align:top}
  th{background:#f6f6f7} td.n{text-align:right} td:nth-child(4){word-break:break-all;max-width:240px}
  footer{margin-top:28px;font-size:11px;color:#5b5c60}
  button{margin-top:20px;background:#9b2247;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer}
  @media print{button{display:none} body{padding:0}}
</style></head><body>
${IS_MOCK ? '<div class="marca">DOCUMENTO DE PRUEBA · Generado con datos de prueba de la plataforma. No tiene validez oficial.</div>' : ''}
<header><div><h1>Acuse de envío · Reporte de Códigos de Ética</h1><p class="muted">${esc(SITE.institucion)}</p><p><b>Entidad federativa:</b> ${esc(a.estado)}</p><p><b>Fecha de envío:</b> ${esc(fecha)}</p></div>
<div class="folio"><p class="muted">Folio</p><b>${esc(a.folio)}</b></div></header>
<div class="resumen"><div><span class="muted">Instituciones obligadas verificadas</span><b>${a.totalInstituciones}</b></div><div><span class="muted">Con código de ética publicado</span><b>${a.totalConCodigo}</b></div></div>
<table><thead><tr><th>#</th><th>Institución</th><th>¿Cuenta con código?</th><th>Enlace</th><th>Instituciones destinatarias</th></tr></thead><tbody>${filas}</tbody></table>
<footer>El proceso de la entidad quedó formalmente cerrado con este envío. Folio derivado de la entidad y la fecha de envío.</footer>
<button onclick="window.print()">Imprimir o guardar como PDF</button>
</body></html>`;
}

export function descargarAcuse(a: AcuseEnvio) {
  descargarArchivo(documentoAcuse(a), `acuse_codigos_etica_${a.folio}.html`, 'text/html;charset=utf-8;');
}
