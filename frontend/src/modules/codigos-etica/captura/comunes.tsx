import { Lock } from 'lucide-react';

/** Aviso de proceso cerrado (mismo mensaje que el aplicativo original). */
export function AvisoCerrado() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-800" role="status">
      <Lock size={18} className="mt-0.5 shrink-0 text-gray-600" aria-hidden />
      <p>
        <b>Este proceso ya fue enviado y está cerrado.</b> No es posible realizar modificaciones; puede consultar y descargar la información.
      </p>
    </div>
  );
}

export const PREGUNTA_CUMPLE =
  '¿El código de ética contempla en sus considerandos o en la fundamentación el ACUERDO por el que se dan a conocer los Lineamientos para la emisión del Código de Ética a que se refiere el artículo 16 de la Ley General de Responsabilidades Administrativas, publicado en el Diario Oficial de la Federación el 12 de octubre de 2018?';

export const PREGUNTA_NUM =
  'Número de instituciones destinatarias (dependencias, entidades o instancias cuyas personas servidoras públicas deban observar las disposiciones del Código de Ética emitido por esta institución, en términos de lo previsto en el artículo 16 de la LGRA).';
