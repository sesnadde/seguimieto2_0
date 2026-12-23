import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Home } from 'lucide-react';
import { ButtonLink } from '@/shared/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="portal-container flex flex-1 flex-col items-center justify-center py-24 text-center">
      <h1 className="text-3xl font-extrabold text-gray-900">No encontramos esta página</h1>
      <p className="lede mt-3 max-w-lg">La dirección puede haber cambiado o no existir. Desde el inicio puede llegar a los tableros, las sesiones y las herramientas de captura.</p>
      <p className="mt-2 text-sm text-gray-500">Código de error: 404</p>
      <ButtonLink to="/" className="mt-6" icon={<Home size={16} aria-hidden />}>
        Ir al inicio
      </ButtonLink>
    </div>
  );
}

/** Error inesperado al cargar una ruta (p. ej. fallo de red al traer un módulo). */
export function RouteError() {
  const error = useRouteError();
  const mensaje = isRouteErrorResponse(error) ? `${error.status} · ${error.statusText}` : error instanceof Error ? error.message : 'Error desconocido';
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-extrabold text-gray-900">No se pudo mostrar esta sección</h1>
      <p className="mt-2 max-w-md text-sm text-gray-600">{mensaje}</p>
      <a href="/" className="mt-6 font-bold text-vino-800 hover:underline">
        Volver al inicio
      </a>
    </div>
  );
}
