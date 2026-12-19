# DEVBYJUAN — Landing de portafolio

Documento del proyecto: qué es, cómo está construido, cómo se comporta y dónde se edita.
Archivo principal: `landing-portafolio.html` (un solo archivo, sin dependencias de build).

---

## 1. Concepto

La landing es un **póster que se convierte en portafolio**. El usuario llega a una pieza editorial (estética de cartel técnico: azul eléctrico, crema, grano, motivos de alambre) y, al hacer scroll, una **mano que sostiene una carpeta** se ilumina y "suelta" los proyectos. La metáfora es directa: *la carpeta contiene el trabajo*.

La historia tiene tres actos:

1. **El póster:** presentación de marca. Se lee completo antes de que nada se mueva.
2. **La carpeta:** el póster se retira, la mano queda sola, se enciende un brillo detrás y los proyectos salen de ella.
3. **El carrusel:** los proyectos quedan alineados y se pueden recorrer. Después, la página sigue con secciones normales.

---

## 2. Estructura de la página

| Orden | Bloque | Id / clase | Comportamiento |
|---|---|---|---|
| 1 | Barra de navegación | `.topnav` | Fija arriba en toda la página. |
| 2 | Escena animada | `#inicio` · `.scene` | Sección alta (340 % del viewport) con un contenedor `sticky` que fija la pantalla mientras corre la animación. |
| 3 | Sobre mí | `#siguiente` · `.next` | Sección normal, fondo crema. Hoy con texto lorem. |
| 4 | Contacto | `#contacto` · `.contact` | Sección normal, fondo oscuro. Hoy con texto lorem. |

Dentro de la escena:

- `.poster-wrap` → el póster (`article.poster`)
  - `.upper` → cabecera (horario + onda), título, subtítulos e imagen principal (`.panel`)
  - `.bottom` → zona de la mano (`.hand`) y columna lateral (`.side`: cruces, sello, matriz, paleta)
- `.layer` → capa de animación encima del póster
  - `#glow` → aura de luz con estelas
  - `#cards` → tarjetas de proyecto
  - `#folder` → copia de la mano que se anima (la del póster queda oculta)
- `#ui` → título "Lo que construyo", flechas y puntos del carrusel
- `#hint` → indicador "Scroll"

---

## 3. La animación, paso a paso

Todo está controlado por un único valor de progreso `p` (de 0 a 1) que representa cuánto se ha recorrido la escena. El progreso **se suaviza** (~110 ms) para que la rueda del mouse no produzca saltos.

| Tramo de `p` | Qué pasa |
|---|---|
| 0.00 – 0.10 | **Pausa.** No se mueve nada: el hero se lee completo. |
| 0.04 – 0.12 | El indicador "Scroll" se desvanece. |
| 0.10 – 0.30 | El bloque superior (título, subtítulos, imagen) sube y se va. Se desvanecen la columna lateral y el fondo del póster. La zona de la mano sube hasta quedar completa y centrada en altura. |
| 0.22 – 0.36 | Se enciende el aura detrás de la carpeta; las estelas empiezan a girar. |
| 0.30 – 0.44 | Sale **FinanceXP** de detrás de la carpeta y se ubica a la derecha (posición lejana). |
| 0.36 – 0.50 | Sale **Creas** y se ubica a la derecha, al lado de la mano (posición cercana). |
| 0.48 | **WAO** queda lista detrás de la carpeta, quieta. |
| 0.50 – 0.70 | La mano se desliza hacia la izquierda y sale por el borde de la pantalla. |
| 0.52 – 0.72 | WAO se revela y ocupa el primer puesto; las tres cards crecen del tamaño de la carpeta al tamaño legible y forman la fila. |
| 0.58 – 0.68 | El aura se apaga antes de que la mano salga. |
| 0.64 – 0.72 | Aparecen el título "Lo que construyo" y los controles. |
| ≥ 0.68 | El carrusel queda activo. |
| 0.72 – 1.00 | Tiempo de lectura; luego la escena cede a la siguiente sección. |

**Reglas que se respetan en toda la animación**

- Las cards **siempre salen por detrás** de la mano y nunca pasan por encima de otra.
- Orden de salida: **derecha → medio → izquierda** (FinanceXP, Creas, WAO), así la fila se llena desde lo más lejano hacia la mano.
- En celular, como no hay espacio a la derecha de la mano, las dos primeras salen **por encima** de ella.
- Solo se animan `transform` y `opacity` (capas por GPU). La geometría se mide una sola vez al cargar o al cambiar el tamaño de la ventana.

---

## 4. Carrusel de proyectos

- Se ven **3 cards** en escritorio, menos en pantallas angostas (1 en celular).
- La card siguiente (y la anterior, cuando ya avanzaste) **asoma tenue** en el borde para indicar que hay más.
- El resto de proyectos espera fuera de la vista y **entra de derecha a izquierda** al avanzar.
- Controles: flechas, puntos, teclado (← →) y deslizar con dedo o mouse.
- Transición de navegación: 0.55 s, `cubic-bezier(.2,.8,.2,1)`.
- El carrusel **recuerda su posición**: si el usuario sube, vuelve suave al inicio; si baja de nuevo, regresa a donde estaba.

### Proyectos cargados

Se editan en el arreglo `PROJECTS` al inicio del script.

| # | Nombre | Etiqueta | Descripción | Tecnologías | Arte |
|---|---|---|---|---|---|
| 01 | WAO | IA | Orquestador de agentes de IA para WhatsApp que atienden, venden y responden por un negocio. | TypeScript · LLM · WhatsApp API | `nodes` |
| 02 | Creas | App | Genera grafos de ideas interconectadas con IA a partir de un solo prompt. | React · Grafos · IA | `torus` |
| 03 | FinanceXP | App | Finanzas personales gamificadas: metas, rachas y niveles para ahorrar jugando. | Flutter · Dart · Gamificación | `bars` |
| 04 | Datos desde Cero | Curso | Curso de análisis de datos para principiantes con Python, MySQL e IA. | Python · MySQL · IA | `waves` |
| 05 | IA Fácil | Ebook | Guía de inteligencia artificial pensada para personas mayores, paso a paso. | Contenido · Hotmart | `spiral` |
| 06 | Radar Dev IA | Automatización | Reporte diario automático con las novedades del desarrollo con IA. | Agentes · Automatización | `mesh` |

Artes disponibles para la cabecera de cada card (SVG generado por código): `nodes`, `torus`, `bars`, `waves`, `spiral`, `mesh`.

> Los textos de las cards son una primera versión y conviene revisarlos.

---

## 5. Comportamiento por pantalla

### Celular y tablet vertical
- Hero = **póster vertical** (proporción A4, 1200 × 1697) centrado bajo la barra.
- La mano vive dentro del póster, abajo a la izquierda.
- Carrusel de 1 card con vecinas asomadas.

### Escritorio (≥ 1024 px de ancho y proporción ≥ 5:4)
- Hero = **composición horizontal** que llena la pantalla:
  - Columna izquierda (ancho según el texto, máx. 33 vw): horario, título en dos líneas, subtítulos uno bajo otro.
  - Imagen principal a la derecha, pegada al texto (≈ 30 px de separación), alto según la pantalla.
  - Mano anclada a la **esquina inferior izquierda de la ventana**: el corte del brazo coincide con el borde, se lee como un brazo que entra al encuadre.
  - La carpeta se ubica automáticamente al menos 28 px por debajo del subtítulo.
- Contenido limitado para que nada quede gigante en monitores muy anchos; el fondo y el aura sí ocupan todo.

### Movimiento reducido
Si el sistema tiene activado *reducir movimiento*, no hay animación: la escena pasa directamente del póster a la fila de proyectos, y las estelas no giran.

---

## 6. Navegación

- **Barra fija** (64 px; 56 px en celular): marca DEVBYJUAN a la izquierda; Proyectos, Sobre mí y Contacto (botón azul) a la derecha. En celular se ocultan los enlaces secundarios.
- **"Proyectos" salta la animación**: lleva directo al carrusel ya armado.
- **Línea de avance**: 2 px bajo la barra, se llena con el progreso de la escena.

---

## 7. Detalles técnicos

- **Un solo archivo HTML**: estilos, script e imágenes (WebP en base64) incluidos. Peso aproximado: 0.5 MB.
- **Fuentes** desde Google Fonts: Archivo, Instrument Serif, Space Mono.
- **Sin librerías**: JavaScript nativo; animación con `requestAnimationFrame` solo mientras hay movimiento.
- **Capas**: la mano, el aura y las cards están en una capa encima del póster; el fondo y el grano del póster son una capa propia que solo cambia de opacidad (no se repinta).

### Dónde ajustar

| Quiero cambiar… | Dónde |
|---|---|
| Proyectos (texto, etiquetas, tecnologías, arte) | Arreglo `PROJECTS` |
| Duración total de la animación | `.scene{height:340vh}` |
| Suavizado del scroll | `const k=1-Math.exp(-dt/110)` → el `110` (ms) |
| Momentos de cada etapa | Los rangos `seg(p, inicio, fin)` dentro de `frame()` |
| Tamaño de las cards | Variable `cwF` dentro de `frame()` |
| Cuántas cards se ven | `Math.min(3, …)` en la variable `C` |
| Tamaño de la mano en escritorio | `.hand img{height:min(44vh,460px)}` en el bloque de escritorio |
| Imagen principal del hero | `<img class="hero" …>` dentro de `.panel` |

---

## 8. Archivos relacionados

| Archivo | Qué es |
|---|---|
| `landing-portafolio.html` | La landing completa. |
| `HeroImg-cabello-igualado.png` | Imagen del hero con el tono del cabello corregido (1500 × 1073). |
| `panel-cosmico.png` / `.html` | Asset del primer boceto del panel (degradado, globo, íconos). |
| Figma "DEVBYJUAN — Póster Builder" | Póster vertical y versión 5:4 con capas editables y componentes (toroide, cruz, espiral). |

---

## 9. Pendientes

- Reemplazar el lorem de: hero (horario, título, subtítulos), sección Sobre mí y sección Contacto.
- Revisar los textos de las 6 cards.
- En la imagen del hero, el stack dice "My SQL": corregir a "MySQL".
- Definir enlaces reales: cada card y el botón de contacto aún no llevan a ningún lado.
- Si se publica en un sitio, separar las imágenes base64 en archivos para que la página cargue más rápido.
