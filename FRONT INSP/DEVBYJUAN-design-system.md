# DEVBYJUAN — Design System

Sistema visual de la marca DEVBYJUAN tal como se usa en la landing de portafolio y en el póster de Figma.
**Dirección:** cartel técnico editorial. Azul eléctrico sobre crema y tinta, grano analógico, motivos de alambre y retículas de ingeniería. Serio, preciso y con un toque retro-futurista.

---

## 1. Principios

1. **Un solo azul manda.** El azul de marca es el protagonista; los demás colores lo acompañan.
2. **Precisión de plano técnico.** Retículas, líneas finas, nodos y etiquetas en monoespaciada.
3. **Textura sobre plano.** Un grano sutil quita lo digital y da sensación de impreso.
4. **Contraste de tipografías.** Grotesca muy pesada para gritar, serif itálica para matizar, mono para el dato.
5. **Vectores siempre.** Íconos, flechas y viñetas son SVG; nunca símbolos Unicode (en el celular se ven como emoji).

---

## 2. Color

### 2.1 Núcleo (uso diario)

| Token | Hex | Uso |
|---|---|---|
| `--blue` | `#2440D6` | Azul de marca. Títulos display, fondos de bloque, botones, bordes, retículas. |
| `--cream` | `#F2EEE3` | Texto sobre azul o tinta, fondo de cards y secciones claras. |
| `--ink` | `#0B0C14` | Fondo del póster. |
| `--page` | `#07080F` | Fondo de página y de la escena. |
| `--lavender` | `#DDE2F6` | Texto principal sobre oscuro. |
| `--paper` | `#E6E2D9` | Fondo crema del retrato. |
| `--text-on-cream` | `#2A2D3E` | Texto de párrafo sobre crema. |

### 2.2 Grises fríos (texto secundario sobre oscuro)

| Hex | Uso |
|---|---|
| `#C9CEDF` | Enlaces de navegación, íconos lineales. |
| `#BFC4D6` | Metadatos (horario, cabecera). |
| `#8E95B2` | Indicadores y textos de apoyo ("Scroll", etiquetas). |

### 2.3 Paleta extendida de azules (escala nocturna)

Para degradados, ilustraciones y la barra de paleta del póster.

| Token | Hex | Nombre |
|---|---|---|
| `--rich-black` | `#00072D` | Negro azulado |
| `--navy-900` | `#051650` | Navy profundo |
| `--navy-700` | `#0A2472` | Azul medianoche |
| `--cobalt` | `#123499` | Cobalto |
| `--royal` | `#1A43BF` | Azul real |
| `--electric` | `#0D34E9` | Azul eléctrico |
| `--indigo` | `#0A0BA4` | Índigo |
| `--royal-blue` | `#014BAA` | Royal blue |
| `--void` | `#01011D` | Casi negro |
| `--cream-warm` | `#F8F3F0` | Crema cálido |

### 2.4 Contraste (accesibilidad)

| Combinación | Relación aprox. | Veredicto |
|---|---|---|
| Crema `#F2EEE3` sobre tinta `#0B0C14` | > 15:1 | Texto de cualquier tamaño. |
| Azul `#2440D6` sobre crema `#F2EEE3` | ≈ 6.5:1 | Texto de cualquier tamaño. |
| Crema sobre azul `#2440D6` | ≈ 6.5:1 | Texto de cualquier tamaño. |
| Azul `#2440D6` sobre tinta `#0B0C14` | ≈ 2.6:1 | **Solo display gigante o decoración.** Para texto azul sobre oscuro usar un azul más claro (p. ej. `#5B7BFF`, ≈ 5:1). |

---

## 3. Tipografía

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| Display / títulos | **Archivo** | 900 | Títulos grandes, nombres de proyecto, marca en la barra. |
| Texto | **Archivo** | 500 · 700 | Párrafos, descripciones, cabecera. |
| Acento editorial | **Instrument Serif** | Itálica | Subtítulos en mayúsculas. |
| Datos / etiquetas | **Space Mono** | 400 · 700 | Navegación, chips, números de card, etiquetas, ficha técnica. |
| Wordmark del póster | **Michroma** | Regular | "DEVBYJUAN" en el póster de Figma. |

### Escala

| Estilo | Tamaño | Interlineado | Tracking | Notas |
|---|---|---|---|---|
| Display hero (escritorio) | `clamp(60px, 7.4vw, 140px)` | 0.84 | −5.5 % | Archivo 900, azul, dos líneas. |
| Display hero (póster) | 11.6 cqw | 0.86 | −5.5 % | Relativo al ancho del póster. |
| Título de sección | `clamp(44px, 9vw, 140px)` | 0.86 | −5.5 % | Archivo 900. |
| Título del carrusel | `clamp(28px, 4vw, 52px)` | 1 | −4 % | Archivo 900, mayúsculas, crema. |
| Nombre de proyecto | 8 % del ancho de la card | 1 | −3 % | Archivo 900, azul. |
| Párrafo | `clamp(15px, 1.5vw, 19px)` | 1.5 | 0 | Archivo 500. |
| Descripción de card | 4.3 % del ancho de la card | 1.35 | 0 | Máx. 2 líneas. |
| Subtítulo editorial | `clamp(14px, 1.15vw, 20px)` | 1.2 | +2 % | Instrument Serif itálica, mayúsculas. |
| Navegación / etiquetas | 11–12 px | 1 | +16 a +24 % | Space Mono 700, mayúsculas. |
| Chip | 3.3 % del ancho de la card | 1 | 0 | Space Mono 700. |

**Reglas**

- Los títulos display se escriben con tracking negativo y líneas muy apretadas.
- Las mayúsculas en mono siempre llevan tracking amplio.
- Por diseño, la serif itálica nunca se usa en párrafos largos.
- En la escritura, "Python" va siempre así (en narraciones de voz se pronuncia "Páiton").

---

## 4. Espaciado y layout

- **Márgenes laterales:** 4 vw en escritorio y en la barra; 6 vw en secciones de contenido.
- **Alto de barra:** 64 px (56 px en celular).
- **Separación texto–imagen en el hero de escritorio:** 2.2 vw (≈ 30 px).
- **Separación entre cards:** 6 % del ancho de la card, mínimo 16 px.
- **Grilla del hero de escritorio:** dos columnas, `fit-content(33vw)` para el texto y el resto para la imagen.
- **Proporciones clave:**
  - Póster vertical: 1200 × 1697 (A4).
  - Póster horizontal / Figma: 5:4 (1500 × 1200).
  - Imagen del hero: 1500 × 1073.
  - Card de proyecto: misma proporción que la carpeta (≈ 1 : 0.76).

---

## 5. Forma

| Elemento | Radio |
|---|---|
| Card de proyecto | 14 px |
| Imagen del hero (escritorio) | 14 px |
| Panel del retrato (póster) | 10 px |
| Chips | 5–6 px |
| Botón CTA y etiquetas tipo píldora | 99 px (píldora) |
| Botones de flecha | círculo de 46 px |
| Puntos del carrusel | 7 px; el activo es una píldora de 22 × 7 px |

**Bordes:** 1.4–1.6 px en azul o crema. Las retículas usan 1.6 px.

**Sombras**

- Card: `0 24px 50px rgba(0,0,0,.45)` + contorno `0 0 0 1px rgba(36,64,214,.25)`.
- Póster: `0 30px 80px rgba(0,7,45,.6)`.

---

## 6. Textura

- **Grano:** ruido fractal SVG (`feTurbulence`, `baseFrequency .9`, 3 octavas), en mosaico de 220 px.
- Sobre oscuro: opacidad **0.22**, mezcla `overlay`.
- Sobre degradados: opacidad 0.35–0.55, mezcla `overlay` o `soft-light`.
- En fotografía: grano integrado en la imagen (desviación ≈ 0.05–0.06).

---

## 7. Motivos gráficos

Todos son vectores en línea crema sobre azul (o azul sobre crema), con trazo de 1–1.6 px salvo que se indique.

| Motivo | Descripción | Uso |
|---|---|---|
| Toroide de alambre | Toroide inclinado con meridianos y paralelos. | Bloque principal del póster, card de Creas. |
| Esfera de alambre | Globo con latitudes y longitudes. | Variante del bloque principal. |
| Ondas op-art | Líneas verticales gruesas (6–8 px) deformadas por una senoide. | Bloques de patrón, card de Datos desde Cero. |
| Malla ondulada | Retícula deformada por dos montañas gaussianas. | Base del póster, card de Radar Dev IA. |
| Espirales | Espiral de Arquímedes, trazo grueso con remate redondo. | Fila de 4 en el póster, card de IA Fácil. |
| Rayas diagonales | Bandas crema a ≈ 58°. | Bloque de patrón. |
| Cruz de 4 puntos | Cuadrado central con 4 círculos. | Esquinas de bloques. |
| Grafo de nodos | Nodos conectados con un nodo central relleno. | Card de WAO. |
| Barras + tendencia | Barras con una línea punteada ascendente. | Card de FinanceXP. |
| Código de barras | Barras de ancho aleatorio. | Cierre inferior de la columna. |
| Onda de señal | Pulso tipo electrocardiograma sobre una línea. | Cabecera del póster. |
| Sello circular | Texto en círculo alrededor de un globo pequeño. | Columna lateral. |

---

## 8. Fotografía: tratamiento "retícula"

1. Recorte del sujeto sin fondo.
2. **Blanco y negro** contrastado (niveles 0.06–0.86, gamma 1.15) con grano fino. Hay una variante a color con el mismo encuadre.
3. Fondo **crema** `#E6E2D9`.
4. **Bloque azul en diagonal** detrás de los hombros.
5. **Retícula azul** de 1.6 px encima, con líneas alineadas a rasgos del rostro (línea del cabello, frente, borde superior de las gafas, bajo las gafas, bordes de la cara) y **4 nodos** de 5 px en algunos cruces.
6. Borde azul de 2 px con esquinas de 10 px.

---

## 9. Iconografía

- Solo **SVG**, trazo de 2 px, remates y uniones redondeados.
- Color: crema sobre oscuro y azul; azul sobre crema.
- Íconos en uso: chevron izquierda/derecha (carrusel), flecha hacia abajo (indicador de scroll), flecha a la derecha (CTA).

---

## 10. Componentes

### Barra de navegación
Fija. Fondo con degradado oscuro y desenfoque de 10 px. Marca "DEVBY**JUAN**" (Archivo 900, "JUAN" en azul). Enlaces en Space Mono mayúsculas; el CTA "Contacto" es una píldora azul. Debajo, una línea de avance azul de 2 px.

### Card de proyecto
- **Cabecera (46 % del alto):** fondo azul con el arte SVG del proyecto, número `01` arriba a la izquierda y una etiqueta tipo píldora crema arriba a la derecha.
- **Cuerpo:** fondo crema con el nombre (Archivo 900, azul), una descripción de máx. 2 líneas y una fila de chips con contorno azul.
- **Tamaño:** toda la tipografía es relativa al ancho de la card (unidades `cqi`), así escala sin romperse.

### Controles del carrusel
Flechas circulares de 46 px (borde crema al 50 %, fondo oscuro translúcido; al pasar el mouse, fondo azul) y puntos. La card vecina asoma con **42 %** de opacidad.

### CTA
Píldora azul con texto crema y flecha SVG. En fondo oscuro, la variante es una píldora con contorno azul.

### Indicador de scroll
Texto "SCROLL" en Space Mono de 10 px con una flecha SVG que rebota suavemente.

---

## 11. Movimiento

| Token | Valor | Uso |
|---|---|---|
| Curva principal | ease-in-out cúbica | Todas las etapas de la escena. |
| Curva de navegación | `cubic-bezier(.2,.8,.2,1)` · 0.55 s | Carrusel. |
| Suavizado de scroll | ≈ 110 ms | La animación persigue al scroll con inercia. |
| Pausa inicial | 10 % del recorrido | El hero se lee antes de moverse. |
| Estelas del aura | 22 s (horario) y 31 s (antihorario) | Rotación continua mientras el aura está encendida. |

**Aura de luz:** núcleo blanco cálido que se abre a azul y se apaga sin borde (desenfoque de 26 px), una bruma exterior muy suave y dos capas de estelas blancas difuminadas que giran en sentidos opuestos. Mezcla `screen`.

**Reglas**

- Solo se animan `transform` y `opacity`.
- Los elementos nuevos **entran por detrás** de los existentes, nunca por encima.
- Nada desaparece para luego volver a aparecer.
- Con *reducir movimiento* activado: sin animaciones de desplazamiento ni rotación.
