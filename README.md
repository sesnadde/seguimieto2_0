# Seguimiento 2.0 · Plataforma UPPSNA

Plataforma institucional que reúne en un solo sitio los instrumentos de seguimiento del Sistema Nacional Anticorrupción:

- tableros públicos de resultados: informe trimestral de los SEA (SEAS) y códigos de ética;
- sesiones públicas del Comité Coordinador y del Comité Rector del SNF;
- herramientas de captura para las Secretarías Ejecutivas estatales y la SESNA (con sesión);
- repositorio de informes y documentos de consulta (con sesión).

**Etapa actual: frontend con datos de prueba.** Todas las funciones operan sobre datos de prueba identificables. La conexión con los servicios existentes (Supabase, API SESEA, aplicativo Flask de Códigos de ética) ya está preparada y se activa por variables de entorno.

## Estructura del repositorio

```
.
├── frontend/                  Aplicación web (React 19 + Vite + TypeScript + Tailwind)
│   ├── src/                   Código fuente
│   ├── public/                Logotipos, favicon y GeoJSON de las entidades
│   ├── docs/
│   │   ├── ARQUITECTURA.md    Módulos, rutas, accesos, contratos de backend
│   │   └── SISTEMA_DE_DISENO.md  Paleta, tipografía, componentes y reglas de visualización
│   └── README.md              Puesta en marcha y configuración del frontend
├── GUIA_DE_ACTUALIZACION.md   Cómo hacer y publicar cambios
├── netlify.toml               Configuración de despliegue en Netlify
└── README.md
```

## Inicio rápido

Requiere Node.js 20 o superior.

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Sin archivo `.env` la plataforma arranca en modo de datos de prueba. Para ver las secciones restringidas, use «Iniciar sesión» y elija un perfil de demostración (Administración SESNA o Enlace estatal).

## Comandos

Desde `frontend/`:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Verificación de tipos |
| `npm run lint` | ESLint |
| `npm test` | Pruebas (Vitest) |
| `npm run build` | Compilación de producción en `frontend/dist/` |
| `npm run preview` | Sirve la compilación de producción |

La compilación es una SPA: el servidor web debe responder `index.html` en cualquier ruta que no sea un archivo.

## Despliegue en Netlify

El archivo [netlify.toml](netlify.toml) ya contiene toda la configuración: compila desde `frontend/` con Node 22, publica `frontend/dist`, redirige todas las rutas a `index.html` y define encabezados de caché y seguridad.

1. En Netlify: **Add new site → Import an existing project → GitHub** y elija `sesnadde/seguimieto2_0`.
2. Deje los campos de compilación como los propone Netlify (los toma de `netlify.toml`) y pulse **Deploy**.
3. Cada *push* a `main` publica una nueva versión; cada *pull request* genera una vista previa.

Sin más configuración, el sitio funciona con datos de prueba. Para conectar los servicios reales, defina `VITE_DATA_SOURCE=supabase` y las demás variables `VITE_*` de [frontend/.env.example](frontend/.env.example) en **Site configuration → Environment variables** y vuelva a desplegar. Las variables `VITE_*` quedan incluidas en el código que descarga el navegador: nunca ponga ahí llaves privadas, solo la llave pública (*anon*) de Supabase.

## Documentación

- [Puesta en marcha y variables de entorno](frontend/README.md)
- [Arquitectura](frontend/docs/ARQUITECTURA.md)
- [Sistema de diseño](frontend/docs/SISTEMA_DE_DISENO.md)
- [Guía de actualización](GUIA_DE_ACTUALIZACION.md)
