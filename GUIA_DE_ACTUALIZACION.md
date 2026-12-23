# Guía de actualización

Pasos y reglas para modificar la plataforma sin romper lo que ya funciona. Léala antes de cada cambio. Los detalles técnicos están en [ARQUITECTURA.md](frontend/docs/ARQUITECTURA.md) y [SISTEMA_DE_DISENO.md](frontend/docs/SISTEMA_DE_DISENO.md); esta guía dice cuándo consultar cada uno.

## 1. Antes de empezar

```bash
git clone https://github.com/sesnadde/seguimieto2_0.git
cd seguimieto2_0/frontend
npm install
npm run dev
```

- Trabaje siempre en una rama, nunca directamente en `main`:
  ```bash
  git checkout main && git pull
  git checkout -b tipo/descripcion-corta     # p. ej. ajuste/portada-titular
  ```
- Prefijos de rama sugeridos: `funcion/` (algo nuevo), `ajuste/` (cambio de contenido o diseño), `correccion/` (error), `datos/` (catálogos), `docs/` (documentación).

## 2. Dónde se cambia cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Textos y bloques de la portada | `frontend/src/pages/HomePage.tsx` y `frontend/src/pages/inicio/` |
| Menú principal | `frontend/src/app/navegacion.ts` |
| Rutas y niveles de acceso | `frontend/src/app/routes.tsx`, `frontend/src/auth/types.ts` |
| Nombre, rutas o descripción de un instrumento | `frontend/src/app/instrumentos.ts` |
| Datos institucionales (nombre del sitio, logotipos, pie) | `frontend/src/config/site.ts` |
| Catálogo de sesiones públicas | `frontend/src/modules/sesiones/datos.ts` |
| Informes y documentos de consulta | `frontend/src/modules/documentos/catalogo.ts` |
| Nombres y variantes de las entidades federativas | `frontend/src/shared/data/entidades.ts` |
| Colores de gráficas y mapas | `frontend/src/shared/dataviz/palette.ts` |
| Componentes de interfaz (botones, campos, avisos) | `frontend/src/shared/ui/` |
| Logotipos, favicon, mapa base | `frontend/public/brand/`, `frontend/public/geo/` |

### Casos frecuentes

**Agregar una sesión pública.** En `SESIONES_MUESTRA` (`modules/sesiones/datos.ts`) añada una línea con `sesion(órgano, tipo, número, 'AAAA-MM-DD', descripción)`. Cuando exista el identificador real de YouTube, asígnelo en `videoId`; mientras sea `null`, el botón ofrece «Buscar en YouTube». En la etapa de backend este catálogo pasa a `GET /api/sesiones` con la misma forma.

**Agregar un documento.** Agregue una ficha en `DOCUMENTOS_FIJOS` (`modules/documentos/catalogo.ts`) con su `categoria`, `tipo`, `bucket`, `archivo` y `origen`. Los informes trimestrales SEAS se generan solos a partir de los periodos con datos; no se capturan a mano.

**Agregar un instrumento nuevo.** Siga los cinco pasos de [ARQUITECTURA.md §7](frontend/docs/ARQUITECTURA.md#7-cómo-agregar-un-instrumento).

**Conectar el backend real.** Copie `frontend/.env.example` como `frontend/.env`, complete las URL y llaves y cambie `VITE_DATA_SOURCE=supabase`. Las vistas no cambian; cada servicio ya tiene su implementación real (ver [ARQUITECTURA.md §5 y §9](frontend/docs/ARQUITECTURA.md#5-datos-modo-de-prueba-y-modo-real)). El enganche de autenticación para Supabase (`setSupabaseTokenProvider`) y el error de concurrencia (`ReportConflictError`) ya existen aunque hoy no se usen: se conservan para esa etapa.

## 3. Reglas de diseño que no se negocian

Revise [SISTEMA_DE_DISENO.md](frontend/docs/SISTEMA_DE_DISENO.md) antes de tocar estilos o gráficas. En resumen:

- **Una sola tipografía: Noto Sans** (servida localmente). No se cambia ni se agrega otra familia.
- **Sin pastillas ni antetítulos** (*eyebrows*): nada de etiquetas redondeadas de color ni rótulos pequeños sobre los títulos.
- **Marcos neutros**: bordes y filetes solo en gris. Sin franjas ni bordes de color en tarjetas o secciones.
- **Gráficas**: cada una responde a una pregunta; el valor va rotulado en la barra, sin leyenda cuando basta la etiqueta; siempre con su tabla en «Ver los datos».
- **Datos de prueba identificables**: todo dato ficticio lleva su aviso, y los correos y enlaces usan `example.org`. Nunca suba datos personales reales ni llaves.
- **Accesibilidad**: objetivos táctiles de 44 px como mínimo, foco visible, `aria-label` en gráficas y mapas, contraste validado.

## 4. Verificación antes de subir

Desde `frontend/`, todo debe pasar sin errores ni advertencias:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Revise además en el navegador, a 1440 px y a 390 px de ancho:

- las rutas que tocó, sin sesión y con cada perfil de demostración que aplique;
- que no haya errores en la consola ni desplazamiento horizontal;
- si cambió datos de prueba, use «Restablecer datos de prueba» (en el pie) y vuelva a revisar.

### Limpieza periódica de código sin uso

Antes de una entrega grande, busque archivos, exportaciones y dependencias que ya nadie usa:

```bash
npx knip
```

Elimine lo que aparezca, salvo los enganches de backend mencionados en la sección 2. Si borra un componente, borre también su mención en la documentación.

## 5. Subir los cambios

```bash
git add -A
git status                       # revise que no vaya .env ni dist/
git commit -m "Ajusta el titular de la portada"
git push -u origin tipo/descripcion-corta
```

- Mensajes de *commit* en español, en presente y con verbo al inicio: «Agrega…», «Corrige…», «Elimina…», «Actualiza…». Una idea por *commit*.
- Abra una *pull request* hacia `main` en GitHub. En la descripción indique qué cambió, por qué y cómo lo verificó (capturas si es visual).
- Fusione solo después de la revisión y con la verificación de la sección 4 en verde.
- Netlify crea una vista previa de cada *pull request* (enlace en la propia PR): revísela antes de fusionar. Al fusionar en `main`, el sitio se publica solo.
- Si una publicación sale mal, en Netlify abra **Deploys**, elija la versión anterior y pulse **Publish deploy** para regresar a ella mientras se corrige.

## 6. Documentación

Actualice la documentación en el mismo cambio que el código:

| Si cambió… | Actualice |
|---|---|
| Rutas, permisos, módulos o contratos de backend | `frontend/docs/ARQUITECTURA.md` |
| Colores, componentes, patrones de la portada o de gráficas | `frontend/docs/SISTEMA_DE_DISENO.md` |
| Comandos, variables de entorno o requisitos | `frontend/README.md` y `frontend/.env.example` |
| Compilación, redirecciones o encabezados del sitio | `netlify.toml` y la sección de despliegue del `README.md` |
| Este flujo de trabajo | `GUIA_DE_ACTUALIZACION.md` |

## 7. Lista de comprobación

- [ ] Trabajé en una rama propia.
- [ ] Respeté las reglas de diseño de la sección 3.
- [ ] `typecheck`, `lint`, `test` y `build` pasan.
- [ ] Revisé en escritorio y en teléfono, sin errores de consola.
- [ ] No incluí `.env`, llaves, datos personales reales ni `dist/`.
- [ ] Actualicé la documentación que corresponde.
