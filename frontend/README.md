# Plataforma UPPSNA (frontend)

Plataforma institucional unificada de los instrumentos de seguimiento del Sistema Nacional Anticorrupción. Reúne:

- los tableros públicos de resultados (SEAS y Códigos de ética);
- las sesiones públicas del SNA;
- las herramientas de captura (restringidas);
- el repositorio de documentos (restringido).

**Etapa actual: frontend con datos de prueba.** Todas las funciones de los aplicativos originales están disponibles y operan sobre datos de prueba identificables. La integración con los servicios existentes ya está preparada (ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)).

## Puesta en marcha

Requiere Node.js 20 o superior.

```bash
npm install        # .npmrc ya fija legacy-peer-deps
npm run dev        # http://localhost:5173
```

Para recorrer las secciones restringidas, use «Iniciar sesión» y elija un perfil de demostración:

- **Administración SESNA**: tablero nacional, periodos y estructura de la captura SEAS; selector de entidad en Códigos.
- **Enlace estatal** con una entidad: formulario trimestral SEAS y captura de Códigos de ética de esa entidad.

Lo que se captura se guarda en el navegador y se refleja en los tableros públicos. «Restablecer datos de prueba», en el pie, devuelve todo al estado inicial.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Verificación de tipos y compilación de producción en `dist/` |
| `npm run preview` | Sirve la compilación de producción |
| `npm run typecheck` | Verificación de tipos |
| `npm run lint` | ESLint |
| `npm test` | Pruebas (Vitest) |

## Configuración

Copie `.env.example` como `.env`.

| Variable | Uso |
|---|---|
| `VITE_DATA_SOURCE` | `mock` (predeterminado, sin backend) o `supabase` (servicios reales) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Captura SEAS |
| `VITE_SESEA_API_URL` | API del tablero de resultados SESEA |
| `VITE_CODIGOS_API_URL` | Aplicativo Flask de Códigos de ética |
| `VITE_AUTH0_*` | Proveedor de identidad (etapa de backend) |

La compilación es una SPA. El servidor web debe responder `index.html` en cualquier ruta que no sea un archivo.

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md): estructura, rutas y accesos, integración de cada aplicativo, contratos de backend, sesión y cómo agregar un instrumento.
- [Sistema de diseño](docs/SISTEMA_DE_DISENO.md): paleta y su validación, tipografía, componentes, patrones y reglas de visualización.
