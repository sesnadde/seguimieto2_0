# Plataforma UPPSNA · Sistema de diseño

Minimalista, institucional y orientado a la lectura de datos. Usa fondos blancos y neutros, una jerarquía tipográfica clara, espacios amplios, sombras ligeras, bordes discretos y radios moderados. No usa degradados ni elementos decorativos, con una excepción acotada: el tratamiento editorial de la portada (§5.1).

Los tokens viven en `tailwind.config.js` y `src/styles/index.css`. Los componentes viven en `src/shared/ui` y `src/shared/dataviz`.

## 1. Color

### Paleta institucional

Las rampas de Tailwind se construyen alrededor de cada color institucional (★ marca el paso exacto).

| Nombre | Hex | Rampa | Uso |
|---|---|---|---|
| Vino | `#9b2247` | `vino-700` ★ | Acción primaria, acento del instrumento SEAS, serie 1 |
| Vino oscuro | `#611232` | `vino-900` ★ | Pie institucional, botón primario al presionarlo |
| Verde | `#1e5b4f` | `verde-700` ★ | Acento del instrumento Códigos de ética, estado «correcto» |
| Verde oscuro | `#002f2a` | `verde-950` ★ | Texto sobre fondos verdes claros |
| Ocre | `#a57f2c` | `ocre-600` ★ | Avisos de datos de prueba, advertencias |
| Beige | `#e6d194` | `ocre-200` ★ | Distintivo «Modo de datos de prueba», rótulos sobre el pie |
| Negro | `#161a1d` | `gris-900` ★ (`tinta`) | Texto principal |
| Gris | `#98989a` | `gris-400` ★ | Iconos secundarios y bordes de controles |

Para los módulos portados hay **alias de compatibilidad**:

- `guinda` es la rampa vino, con `guinda-950` igual al Vino oscuro.
- `gray`, `green`, `amber` y `blue` apuntan a las rampas neutra, verde, ocre y neutra.

Así las clases originales de la captura SEAS adoptan la identidad sin reescribirse, y no queda ningún color ajeno a la paleta.

Cada instrumento tiene un acento (`ACENTOS` en `app/instrumentos.ts`): **SEAS = vino** y **Códigos de ética = verde**. El acento aparece en las gráficas, en los iconos y en el estado seleccionado. Nunca colorea bordes ni franjas de tarjetas, ni se usa como fondo de grandes superficies.

## 2. Tipografía

- Familia única: **Noto Sans**, la tipografía del tablero SESEA original, servida localmente con `@fontsource-variable/noto-sans` (pesos variables y cursiva). Toda la plataforma, portada incluida, usa esta familia.
- Cifras: `.num`, que usa números tabulares para que las columnas y los indicadores se alineen.
- `font-display` y `font-mono` se conservan en `tailwind.config.js` como alias de Noto Sans, para no reescribir las clases de la portada. En la portada, la cursiva (`<em>`) sigue marcando la palabra de énfasis de los titulares.

| Rol | Clase |
|---|---|
| Título de portada | `text-4xl/5xl font-extrabold` |
| Título de página | `PageHeader` (`text-3xl/4xl font-extrabold`) |
| Título de sección | `SectionHeading` (`text-2xl font-extrabold`) |
| Título de tarjeta o gráfica | `text-base/lg font-extrabold` |
| Metadatos | Línea bajo el título (`text-sm text-gray-600`). No hay antetítulos |
| Texto introductorio | `.lede` |
| Texto | 16 px; secundario `text-gray-600` |

## 3. Espacio, superficie y forma

- **Contenedor**: `.portal-container`, con ancho máximo de 76 rem y márgenes de 16, 24 o 32 px según el ancho.
- **Ritmo vertical**: secciones de 56 px (`py-14`); 24 px entre tarjetas.
- **Superficies**: `.card` (blanco, borde `gris-200`, radio de 14 px, sombra `card`). `.card-interactive` suma la sombra `raised` al pasar el cursor y al recibir el foco.
- **Bandas**: se alternan blanco y `gris-50` para separar secciones. Solo el pie usa un fondo oscuro (vino oscuro).
- **Foco**: anillo vino de 3 px (`shadow-focus`), visible en todo elemento interactivo.

### 3.1 Reglas de composición (toda la plataforma)

- **Sin antetítulos.** El título abre cada bloque. El periodo, el instrumento, el tipo de documento o el nivel de acceso van en una línea de metadatos debajo del título, o se integran en él (por ejemplo, «1. Verificación de entes públicos»). Vale para `PageHeader`, `SectionHeading`, tarjetas, paneles y listas.
- **Marcos sí, bordes de color no.** Los marcos llevan borde gris neutro (`gray-200` o `gray-300/80`). No hay franjas superiores, bordes laterales ni contornos en el color del instrumento o del estado. El estado se dice con texto y un indicador pequeño (icono o cuadro de color) y, si hace falta, con un fondo muy suave (fila verificada).
- **Sin pastillas.** Los estados son rótulos de texto (`Pill`), los filtros son pestañas subrayadas (`FilterTabs`) y los conteos son cifras sin burbuja.
- **Excepciones funcionales.** El foco, el error de un campo, la opción elegida y la pestaña activa sí llevan color en su borde o subrayado, porque señalan una interacción.

## 4. Componentes (`src/shared/ui`)

| Componente | Notas |
|---|---|
| `Button`, `ButtonLink` | Variantes `primary`, `secondary`, `tertiary`, `danger` e `inverse`; tamaños `sm`, `md` y `lg`; estado de carga |
| `TextInput`, `Textarea`, `NumberInput`, `MoneyInput`, `Select`, `Toggle`, `ChoiceGroup` | Misma API que los controles originales de la captura SEAS, con etiqueta, ayuda y error |
| `FilterSelect`, `FilterTabs`, `SearchField`, `Pagination` | Filtros en una sola fila sobre los contenidos que filtran. `FilterTabs` son pestañas subrayadas con su conteo en cifra |
| `TableroPantalla` | Marco de los tableros de resultados en una sola pantalla (ver §5.2) |
| `Modal`, `ConfirmModal` | Foco atrapado, cierre con Esc y retorno del foco |
| `Toast` (`useToast`) | Avisos de éxito, error, advertencia e información |
| `Pill` | Rótulo de texto con un cuadro de color (o un icono) como indicador, sin fondo ni borde. Tonos `neutral`, `brand`, `good`, `warning`, `critical`, `info` y `sample` |
| `EtiquetaAcceso` | Rótulo del nivel de acceso: globo y «Acceso público», o candado y «Requiere sesión» (`restringido`) |
| `PageHeader`, `Breadcrumbs`, `SectionHeading` | Jerarquía de página consistente entre módulos. Sin antetítulo: el contexto va en `meta`, debajo del texto introductorio |
| `Loading`, `LoadError`, `EmptyState` | Los tres estados de toda vista con datos |
| `SampleDataNotice`, `SampleDataPill`, `SampleDataLabel` | Señalan los datos de prueba y desaparecen en modo real. `SampleDataNotice` tiene una variante `caja`, con marco neutro, y otra `linea`, sin marco; `SampleDataPill` y `SampleDataLabel` son rótulos de texto con el icono de matraz |

Los **niveles de acceso** se señalan igual en toda la plataforma con `EtiquetaAcceso`: globo para «Acceso público» y candado para «Requiere sesión».

## 5. Patrones de la plataforma

- **Panel destacado** (`PanelDestacado`): cada tablero de resultados se presenta con una cifra principal, dos de apoyo y un mapa reducido. Todo el panel lleva al tablero completo. Tiene dos variantes:
  - `tarjeta` (predeterminada, en `/resultados`): tarjeta con marco neutro. Título, y debajo el periodo y el rótulo de datos de prueba.
  - `editorial` (portada): marco neutro, título grande y el periodo debajo; las cifras se separan con filetes. No rotula los datos de prueba, así que va debajo de un `SampleDataNotice`.
- **Marco de herramienta**: barra del módulo con regreso a `/captura`, título, entidad, pasos o vistas y el distintivo de datos de prueba. Lo comparten las dos capturas.

### 5.2 Tableros de resultados en una sola pantalla

Cada tablero (`/resultados/seas`, `/resultados/codigos-etica`) se ve completo en una pantalla de escritorio, sin desplazar la página. Se activa con la variante `tablero:` de Tailwind (≥ 1024 px de ancho y ≥ 600 px de alto); `tablero-bajo:` (hasta 820 px de alto, típico de portátiles) compacta un poco más. En pantallas pequeñas todo vuelve al flujo normal de la página.

- **Marco** (`TableroPantalla`): ocupa el alto de la ventana menos la cabecera del sitio. Tiene dos variantes:
  - `banda` (SEAS): reproduce el tablero SESEA original. Franja con degradado vino (`#611232` → `#9b2247`), título en mayúsculas blancas, filtros sobre la franja (`FilterSelect tono="banda"`) y descargas como botones blancos de icono (`BotonBanda`). Debajo del título van «Datos de prueba» y «Acerca del tablero». El fondo de la página es `#f2efec` y las migas quedan para lectores de pantalla.
  - `estandar` (Códigos de ética): encabezado en dos líneas: migas y título junto a los filtros; debajo, la selección vigente (entidad, periodo, cobertura), el acceso y los datos de prueba, junto a las descargas. La descripción, la nota de datos de prueba y la fuente completa van en «Acerca del tablero» (diálogo). En pantallas bajas las migas pasan a solo lectores de pantalla.
- **Rejilla**: el cuerpo es una rejilla que llena el alto restante (`.tablero-container`, hasta 100 rem de ancho). Los paneles reparten el alto disponible; los que tienen listas las extienden (`justify-between`) y, si aun así algo no cabe, el panel se desplaza por dentro, nunca la página.
  - SEAS (composición del original, columnas `1fr 1.28fr`): a la izquierda, el mapa del grado de consolidación sobre los avances de la implementación; a la derecha, los cinco mosaicos de designaciones, la fila PDN | profesionalización (`1.15fr 1fr`) y la fila de niveles N0–N4.
  - Códigos de ética: mapa de cumplimiento; cifras principales sobre la serie acumulada; resumen por entidad con desplazamiento interno y encabezado fijo.
- **Paneles** (`ChartCard`): la variante `sesea` reproduce las tarjetas del original (blancas, sin borde, sombra suave, título en mayúsculas vino de 13 px y «Cómo se calcula» como botón (i) junto al título). En el tablero tienen menos relleno, «Ver tabla» como icono con su nombre accesible, «Cómo se calcula» como panel flotante y la vista de tabla ocupa el mismo espacio que la gráfica. Las notas de lectura y de fuente de cada panel se ocultan en pantallas bajas; la fuente común queda al pie del tablero.
- **Gráficas que llenan su panel**: `CajaProporcional` ajusta el mapa al alto disponible sin desbordarlo y `LlenarAlto` entrega el alto libre a las gráficas SVG (`src/shared/dataviz/Ajuste.tsx`).
- **Vista estatal de SEAS**: como en el original, el mapa atenúa las demás entidades, la fila N0–N4 resalta el nivel de la entidad y el texto descriptivo se abre con «Ver texto completo». Los avances muestran fechas y un enlace al documento de cada etapa. Los valores van como texto, sin pastillas, y los mosaicos de designaciones llevan borde gris neutro.

### 5.1 Portada editorial (`src/pages/inicio`)

La portada es un portal de información pública con tratamiento editorial. Las piezas son propias y se alimentan de los datos reales (o de prueba) de los instrumentos.

| Pieza | Archivo | Qué hace |
|---|---|---|
| Aviso superior | `AvisoPortada.tsx` | Franja negra con el periodo más reciente y enlace al tablero SEAS. Se declara en la ruta (`handle.aviso`), así que solo aparece en `/` |
| Titular | `HeroPortada.tsx` | Titular en Noto Sans seminegrita sobre un degradado vino con rayos (`.portada-hero`) y grano. Dos llamadas: resultados y sesiones |
| Resultados | `HomePage.tsx` | Los dos paneles destacados en variante `editorial`, bajo un aviso de datos de prueba en línea |
| Evidencia | `EvidenciaAcumulada.tsx` | Tres cifras con odómetro y una escalera de píxeles (rampa ocre de un solo tono) con los códigos publicados por año, rotulada directamente. Incluye tabla de datos |
| Cómo se construye | `FlujoCaptura.tsx` | Abanico de las 32 entidades hacia la plataforma y los tableros (en teléfono, rejilla de cuatro columnas) y el recorrido de cada captura, con pestañas SEAS y Códigos de ética |
| Explora la plataforma | `ExploraPlataforma.tsx` | Índice de apartados. Datos públicos: una fila por apartado con su cifra, barras con el valor rotulado (sin leyenda) y la tabla en «Ver los datos» |
| Sesiones recientes | `HomePage.tsx` | Lista separada por filetes: fecha, título, tema de la sesión y enlace a YouTube |
| Piezas de apoyo | `Editorial.tsx`, `hooks.ts` | `TitularEditorial`, `CtaEditorial` (variantes `solido`, `contorno`, `claro` y `velo`), `Odometro`, `useEnVista` y `usePrefiereMovimientoReducido` |

Reglas:

- **Filetes antes que marcos.** La estructura la dan los filetes (`border-t` en `tinta/20`), el espacio y la tipografía. Solo los paneles de resultados y la tarjeta del recorrido llevan marco, siempre neutro. Los rótulos de estado y de acceso siguen las reglas de §3.1. Los botones de acción conservan su contorno.
- **Superficie**: fondo `papel` (`#f7f5f0`). Las secciones se separan con un filete `gray-200/70`, no con bandas de color.
- **Degradado y grano**: solo en el titular (`.portada-hero`). El texto del titular queda siempre sobre la zona clara del degradado.
- **Gráficas**: valores rotulados al final de cada barra y categorías nombradas en su etiqueta, así que no hacen falta leyendas. Cuando la cifra principal se refiere a una categoría, esa barra va en color y las demás en gris de contexto. Cada gráfica tiene su tabla equivalente.
- **Movimiento**: los pulsos del abanico, el odómetro y la lista de pasos se animan solo con la sección en pantalla. Con `prefers-reduced-motion` todo queda estático y completo: los pulsos desaparecen y las cifras muestran su valor final.
- **Cifras con odómetro**: el valor completo se anuncia como texto para lectores de pantalla; los rodillos son decorativos (`aria-hidden`).

## 6. Visualización de datos (`src/shared/dataviz`)

### Reglas

- Cada gráfica tiene una tarea. Si basta una cifra, se usa una cifra destacada.
- Las gráficas son barras horizontales, medidores, barras segmentadas, línea o área en el tiempo y mapas coropléticos.
- No hay gráficas decorativas, ejes dobles ni efectos 3D.
- Toda gráfica va en `ChartCard`, que incluye título, nota de lectura, «Cómo se calcula», **alternancia gráfica ↔ tabla** y fuente.
- Tooltip al pasar el cursor por barra, segmento, entidad o punto. Las líneas usan cruz de lectura.
- El texto va en tinta, nunca en el color de la serie. Con dos o más series hay leyenda, y la identidad nunca depende solo del color.
- «Sin información» se muestra en gris con **trama diagonal** (`.hatch-none`), un canal distinto del color.

### Paletas validadas

Se validaron con el verificador de paletas (separación para daltonismo en OKLab, luminosidad, croma y contraste) sobre fondo blanco.

| Paleta | Valores | Resultado |
|---|---|---|
| Categórica (`SERIES`) | `#9b2247`, `#1f8a70`, `#b8862b` (+ contexto `#cbcbcf`) | Pasa los 5 controles. El par adyacente más cercano tiene ΔE 9.6 para protanopía (mínimo recomendado: 8). |
| Variante de la barra de respuestas | `#1f8a70`, `#9b2247`, `#b8862b` | Pasa los 5 controles. Peor par: ΔE 10.0 para deuteranopía. |
| Trío institucional sin ajustar | `#9b2247`, `#1e5b4f`, `#a57f2c` | **No pasa**: el verde queda fuera de la banda de luminosidad (L 0.43) y del croma mínimo (0.065), y su ΔE con el vino es 5.9 para deuteranopía. Por eso las series usan pasos vecinos de las rampas institucionales y los colores exactos se reservan para la interfaz. |
| Secuencial de 5 clases (`SECUENCIAL_5`) | `#dca0b1`, `#c87389`, `#b14966`, `#8f1f42`, `#5a1030` | Un solo tono con luminosidad estrictamente decreciente: L 0.77 → 0.66 → 0.55 → 0.44 → 0.32. «Sin información» (`#e2e2e5`, L 0.91) queda fuera de la rampa y lleva trama. |

La escala de los mapas (`ESCALA_PORCENTAJE`: 0%, 1–25%, 26–50%, 51–75%, 76–100%) coincide con los rangos oficiales de los niveles de consolidación N0–N4.

El tablero SEAS usa `ESCALA_SESEA`, la rampa continua del tablero original: crema `#f7f0e2` (0) → beige `#e6d194` (0.35) → vino `#9b2247` (0.70) → vino oscuro `#611232` (1). El mapa interpola el color de cada valor y la leyenda es una barra de degradado («Bajo 0%» – «100% Alto»). Los mosaicos N0–N4 y las barras de los componentes toman sus colores de la misma rampa. Es una rampa de un solo sentido con luminosidad decreciente, así que se lee como secuencial.

Los porcentajes se escriben sin espacio («66.2%»), con separador de miles y punto decimal en formato `es-MX`. El valor ausente se muestra como «s/d».

**Modo oscuro**: no se implementa en esta etapa. Toda la paleta está validada solo para fondo claro.

## 7. Accesibilidad

- Página en español de México (`lang="es-MX"`), enlace «Saltar al contenido», regiones con nombre y un `h1` por página.
- Contraste AA en texto. Los colores de estado siempre van acompañados de icono y texto.
- Navegación completa con teclado, foco visible, menús con Esc y modales con foco atrapado.
- Equivalente textual de cada gráfica: tabla y `aria-label` con los valores.
- Diseño adaptable desde 360 px. En pantallas pequeñas, la barra de secciones de la captura se vuelve una tira horizontal.

## 8. Identidad

El imagotipo del SNA se usa sin alteraciones: versión a color en la cabecera, solo y sin texto acompañante, y versión blanca en el pie. El favicon es un glifo neutro, no una variante del logotipo.
