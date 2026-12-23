# Plataforma UPPSNA · Arquitectura del frontend

Etapa 1: **frontend**. La plataforma reúne en un solo sitio los aplicativos de seguimiento del Sistema Nacional Anticorrupción. Todas sus funciones operan con **datos de prueba identificables** y ya tienen preparada la integración con los servicios existentes.

| Aplicativo de origen | Módulo en la plataforma |
|---|---|
| Captura SEAS ([npuc1/tablero-seas](https://github.com/npuc1/tablero-seas)) | `src/modules/seas/captura` |
| Tablero de resultados SESEA ([sesnadde/tablero-sesea](https://github.com/sesnadde/tablero-sesea)) | `src/modules/seas/resultados` |
| Códigos de ética: captura y `templates/resultados.html` ([ArieBrito/reporte-codigos-etica](https://github.com/ArieBrito/reporte-codigos-etica)) | `src/modules/codigos-etica` |
| Documentos (informes y repositorio de consulta) | `src/modules/documentos` |
| Sesiones públicas del SNA | `src/modules/sesiones` |

## 1. Pila

React 19, Vite 8, TypeScript 6, Tailwind CSS 3, React Router 7 (`createBrowserRouter`), TanStack Query 5, d3-geo y lucide-react. Las pruebas usan Vitest. La tipografía (Noto Sans, la del tablero SESEA original) se sirve localmente con `@fontsource-variable/noto-sans`.

Es la misma pila de la captura SEAS. Así sus ~8 000 líneas se incorporaron sin reescribirlas y sus pruebas siguen funcionando. Plotly y Chart.js, que usaban los tableros originales, se sustituyeron por componentes propios de visualización (§6 del sistema de diseño). Con ese cambio todas las gráficas comparten la paleta, la tipografía, el tooltip y la vista de tabla.

## 2. Estructura

```
src/
  app/            Registro de instrumentos, apartados del menú y tabla de rutas
  auth/           Sesión (demostración), permisos y guardia de acceso
  config/         Variables de entorno y datos institucionales del sitio
  shared/
    data/         Catálogo único de entidades federativas
    dataviz/      Mapa, barras, líneas, tooltip, tabla, paneles destacados
    layout/       Cabecera, pie y los dos marcos (portal y espacio de trabajo)
    lib/          Formatos, texto, CSV, paginación, almacén de prueba
    ui/           Sistema de componentes (botones, campos, filtros, avisos…)
  modules/
    seas/resultados   Tablero público SEAS (antes tablero-sesea)
    seas/captura      Herramienta de captura SEAS (antes tablero-seas)
    codigos-etica/    Resultados, captura en tres pasos, servicio y datos semilla
    documentos/       Catálogo de informes y documentos de consulta
    sesiones/         Catálogo de sesiones públicas
  pages/          Portada, concentradores, acceso y 404
    inicio/       Piezas de la portada editorial (aviso, titular, evidencia, flujo, índice de apartados)
```

Cada módulo es autocontenido: tiene páginas, servicio y datos. Lo que comparte lo toma de `shared/`. La portada y los concentradores solo importan el **panel destacado** de cada módulo (`Destacado.tsx`).

## 3. Rutas y niveles de acceso

| Ruta | Contenido | Acceso | Marco |
|---|---|---|---|
| `/` | Portada | Público | Portal |
| `/resultados` | Concentrador de tableros | Público | Portal |
| `/resultados/seas` | Tablero SEAS (`?anio=&trimestre=&entidad=`) | Público | Portal |
| `/resultados/codigos-etica` | Tablero de códigos de ética (`?entidad=`) | Público | Portal |
| `/sesiones` | Sesiones del SNA en YouTube | Público | Portal |
| `/captura` | Concentrador de herramientas (informativo) | Visible para todos | Portal |
| `/documentos` | Repositorio | Restringido · `documentos` | Portal |
| `/acceso` | Inicio de sesión (demostración) | Público | Portal |
| `/captura/seas/*` | Captura SEAS (enlace y administración) | Restringido · `captura:seas` | Espacio de trabajo |
| `/captura/codigos-etica[/instituciones\|/codigos]` | Captura de códigos (resumen y dos pasos) | Restringido · `captura:codigos-etica` | Espacio de trabajo |

- **Portal**: cabecera completa, pie institucional y desplazamiento de la página.
- **Espacio de trabajo**: cabecera compacta, sin pie y con área de contenido de altura fija. Ahí funcionan la barra lateral y la barra de acciones fija de los formularios.
- Cada página se carga bajo demanda (`React.lazy`), así que la portada no descarga el código de la captura.
- Una ruta puede declarar un aviso superior en `handle.aviso`; `PortalLayout` lo coloca sobre la cabecera. Hoy solo lo usa la portada.
- El menú ordena primero lo público. Los apartados restringidos llevan un candado en el menú, en la portada y en los concentradores.

## 4. Sesión y permisos

La plataforma tiene dos roles, que vienen de los aplicativos originales:

- `admin`: personal de la SESNA (en la captura SEAS: rol `admin`).
- `enlace`: persona enlace de una Secretaría Ejecutiva estatal, ligada a una entidad (en SEAS: `reporter`; en Códigos: `estado` en los metadatos del usuario).

Los permisos son `captura:seas`, `captura:codigos-etica` y `documentos`.

- **Hoy**: `/acceso` crea una sesión de **demostración** en `sessionStorage`. Se elige un perfil y, si es enlace, una entidad. No hay contraseñas.
- **Guardia de acceso**: `RequireAccess` nunca redirige en silencio.
  - Sin sesión, explica por qué el contenido es restringido y ofrece iniciar sesión (`?next=` regresa a la página).
  - Con sesión pero sin permiso, lo indica.
- **Puente con SEAS**: `SeasCapturaApp` traduce la sesión de la plataforma al usuario que espera la captura (`admin` / `reporter` + `estadoId`). Al cerrar sesión en el módulo, también se cierra en la plataforma.

**Recomendación para la etapa de backend: un solo proveedor de identidad.** La captura SEAS ya usa Auth0 como *third-party auth* de Supabase, con políticas RLS por rol y entidad.

1. Usar Auth0 para toda la plataforma, con las claims `rol` y `entidad`.
2. Reemplazar la implementación de `AuthProvider` (`src/auth/AuthContext.tsx`) por el SDK de Auth0. Las vistas solo consumen `useAuth()` y no cambian.
3. Cambiar el aplicativo Flask de Códigos de cookie de sesión a validación del JWT de Auth0 (`Authorization: Bearer`). Si se conserva la cookie, servir Flask bajo el mismo dominio mediante un proxy inverso.
4. La autorización real debe vivir en el servidor (RLS en Supabase y decoradores en Flask). La guardia del frontend solo orienta la navegación.

## 5. Datos: modo de prueba y modo real

`VITE_DATA_SOURCE=mock` es el valor predeterminado. Cada servicio tiene dos implementaciones detrás de la misma función: una de prueba y una real. Las vistas no saben cuál se usa.

### Modo de prueba

Se activa con `mock`.

- Lo que se captura persiste en `localStorage` (prefijo `uppsna:mock:` y `seas-captura:base`).
- Lo capturado se refleja en los tableros públicos. Por ejemplo, un código de ética registrado aparece al instante en el mapa de resultados, como en el aplicativo original.
- Se simula latencia de red para que se vean los estados de carga.
- El pie ofrece «Restablecer datos de prueba».

### Contratos de la etapa de backend

| Módulo | Servicio | Contrato que ya consume el código |
|---|---|---|
| Resultados SEAS | API del tablero SESEA (`VITE_SESEA_API_URL`) | `GET /api/datos` (tabla `dashboard_sesea`) · `GET /api/descargar?tipo=datos` · `GET /api/descargar?tipo=informe\|fichas&anio=&trimestre=` → `{ url }` |
| Captura SEAS | Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) | Tablas `reportes`, `periodos`, `estructura_sea`, `estados` y `profiles`. Es el código original en `services/supabase/`, con control de concurrencia optimista por `updated_at`. |
| Códigos de ética | Aplicativo Flask (`VITE_CODIGOS_API_URL`) | `GET /api/resultados` · `GET /bootstrap-instituciones` · `POST /guardar-validacion` · `GET /hay-entes-confirmados` · `GET /bootstrap-codigos` · `POST /guardar-validacion-codigos` · `POST /enviar-validacion` · `GET /proceso-cerrado` · `/informe/{ver\|descargar}` · `/documentos/descargar/{slug}` |
| Documentos | Los anteriores | Informes SEAS en el bucket `Archivos` (vía SESEA). Informe y repositorio de Códigos vía Flask. La LGRA se abre desde la Cámara de Diputados. |
| Sesiones | **Por definir** | `GET /api/sesiones` → `Sesion[]` (ver `src/modules/sesiones/datos.ts`). No hay un catálogo previo: hay que crearlo con los identificadores reales de YouTube. |

Las reglas del modo de prueba de Códigos son las mismas del backend Flask:

- Normalización de nombres (`claveNombre` = `normalizar_texto()`).
- Detección de duplicados.
- Respuesta «No se recibió información» para los entes sin captura al enviar.
- Folio del acuse: primeros 8 caracteres del SHA-256.
- Cierre del proceso al enviar.

### Cómo se identifican los datos de prueba

- Aviso «Datos de prueba» en cada vista con datos, distintivo en paneles y tarjetas, y «Modo de datos de prueba» en el pie. Todo desaparece en modo real.
- Enlaces a `example.org`, personas titulares «de prueba» y correos `@example.org`.
- Acuse con la franja «DOCUMENTO DE PRUEBA».
- Sesiones sin identificador de video: el botón dice «Buscar en YouTube» en lugar de «Ver transmisión».
- Las descargas que dependen del almacenamiento institucional explican en pantalla qué archivo y qué bucket usarán. No simulan el archivo.

## 6. Catálogo único de entidades

Cada fuente nombra a las entidades de forma distinta: `MEX`, «Estado de México», «México», «Michoacán de Ocampo»…

`shared/data/entidades.ts` concilia todas las variantes en una clave canónica (la de la captura SEAS). Con eso los módulos comparten el mismo mapa y el mismo filtro de entidad.

## 7. Cómo agregar un instrumento

1. Crear `src/modules/<id>/` con `resultados/` (página y `Destacado.tsx`), `captura/` y `service.ts`.
2. Registrar su ficha en `src/app/instrumentos.ts`: nombre, acento, rutas y descripción de la captura. El menú, los concentradores y los filtros de Documentos lo toman de ahí.
3. Agregar sus rutas en `src/app/routes.tsx`, con `RequireAccess` y un permiso nuevo en `src/auth/types.ts` para la captura.
4. Añadir su panel destacado en la portada y en `/resultados`, y su fila en «Explora la plataforma» (`src/pages/inicio/ExploraPlataforma.tsx`).
5. Si publica documentos, declararlos en `src/modules/documentos/catalogo.ts`.

## 8. Verificación de esta entrega

- `npm run typecheck`, `npm run lint` y `npm run build`: sin errores ni advertencias.
- `npm test`: 31 pruebas de la lógica de captura SEAS (heredadas del original). Todas pasan.
- Revisión visual en Edge (1440 px y 390 px) de todas las rutas:
  - públicas sin sesión;
  - restringidas sin sesión y con sesión de enlace;
  - captura SEAS como enlace y como administración;
  - los tres pasos de Códigos;
  - Documentos.

  Resultado: sin errores de consola ni desbordamiento horizontal.

## 9. Pendiente para la etapa de backend

- Conectar las URL y llaves de `.env` y cambiar a `VITE_DATA_SOURCE=supabase`.
- Unificar la autenticación (§4) y aplicar la autorización en el servidor.
- Publicar el catálogo de sesiones con sus identificadores de YouTube.
- Confirmar CORS, o el proxy inverso, para el aplicativo Flask y la API SESEA.
- Cargar los archivos del repositorio en los buckets indicados en `documentos/catalogo.ts`.
