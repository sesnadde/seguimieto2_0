import { instrumentoPorId } from '@/app/instrumentos';
import { MapLegend, MexicoMap } from '@/shared/dataviz/MexicoMap';
import { PanelDestacado } from '@/shared/dataviz/PanelDestacado';
import { ESCALA_PORCENTAJE } from '@/shared/dataviz/palette';
import { formatoNumero, formatoPorcentaje, textoTrimestre } from '@/shared/lib/format';
import { resumenSeas, useFilasSesea } from './datos';

/** Panel del tablero SEAS para la portada y el concentrador de resultados. */
export function DestacadoSeas({ variante }: { variante?: 'tarjeta' | 'editorial' } = {}) {
  const { data, isPending, isError } = useFilasSesea();
  const resumen = data ? resumenSeas(data) : null;
  const ind = resumen?.indicadores;
  return (
    <PanelDestacado
      variante={variante}
      instrumento={instrumentoPorId('seas')}
      cargando={isPending}
      periodo={resumen ? `${textoTrimestre(resumen.periodo.trimestre)} de ${resumen.periodo.anio}` : undefined}
      principal={
        isError
          ? { valor: 's/d', etiqueta: 'No se pudo cargar la información' }
          : { valor: formatoPorcentaje(ind?.gradoTotal ?? null), etiqueta: 'Grado de consolidación promedio', detalle: `${resumen?.entidadesConInformacion ?? 0} entidades con información` }
      }
      cifras={[
        { etiqueta: 'Entes interconectados a la PDN', valor: formatoPorcentaje(ind?.pdnPorcentaje ?? null) },
        { etiqueta: 'Designaciones vigentes', valor: formatoNumero(ind?.designacionesVigentes ?? null), detalle: ind ? `de ${ind.designacionesTotal.toLocaleString('es-MX')} posiciones` : undefined },
      ]}
      visual={
        resumen && (
          <div className="flex flex-col gap-2">
            <MexicoMap mini titulo="Grado de consolidación por entidad" valores={resumen.grados} escala={ESCALA_PORCENTAJE} />
            <MapLegend escala={ESCALA_PORCENTAJE} />
          </div>
        )
      }
      pie="Fuente: Informe trimestral sobre la situación de los SEA."
    />
  );
}
