import { instrumentoPorId } from '@/app/instrumentos';
import { MapLegend, MexicoMap } from '@/shared/dataviz/MexicoMap';
import { PanelDestacado } from '@/shared/dataviz/PanelDestacado';
import { ESCALA_PORCENTAJE } from '@/shared/dataviz/palette';
import { formatoNumero, formatoPorcentaje } from '@/shared/lib/format';
import { resumirCodigos, useResultadosCodigos } from './datos';

/** Panel del tablero de Códigos de ética para la portada y el concentrador. */
export function DestacadoCodigos({ variante }: { variante?: 'tarjeta' | 'editorial' } = {}) {
  const { data, isPending, isError } = useResultadosCodigos();
  const r = data ? resumirCodigos(data) : null;
  return (
    <PanelDestacado
      variante={variante}
      instrumento={instrumentoPorId('codigos-etica')}
      cargando={isPending}
      periodo="Se actualiza con cada captura"
      principal={
        isError
          ? { valor: 's/d', etiqueta: 'No se pudo cargar la información' }
          : { valor: formatoPorcentaje(r?.nacional.porcentaje ?? null), etiqueta: 'De los códigos publicados cumplen los Lineamientos del SNA', detalle: `${r?.entidadesConInformacion ?? 0} entidades con información` }
      }
      cifras={[
        { etiqueta: 'Códigos de ética registrados', valor: formatoNumero(r?.nacional.publicados ?? null) },
        { etiqueta: 'Cumplen los Lineamientos', valor: formatoNumero(r?.nacional.cumplen ?? null) },
      ]}
      visual={
        r && (
          <div className="flex flex-col gap-2">
            <MexicoMap mini titulo="Cumplimiento de los Lineamientos por entidad" valores={r.valoresMapa} escala={ESCALA_PORCENTAJE} />
            <MapLegend escala={ESCALA_PORCENTAJE} />
          </div>
        )
      }
      pie="Fuente: Secretarías Ejecutivas de los Sistemas Nacional y Estatales Anticorrupción."
    />
  );
}
