# Design System — SensiBrew

Sistema visual de la PWA: **"Dorado cerveza"**. Blanco cálido y tinta, ámbar cerveza en botones y chips, verde fresco para links y acentos, fichas planas con sombra dura y el color de cada cerveza como protagonista. Hecho en Medellín, con voz cercana y humor. Todo se genera con CSS, SVG y tokens de Tailwind v4; no hay fotos ni fuentes externas.

Fuente de verdad del código: `src/index.css` (`@theme` y utilidades), `src/lib/srm.ts`, `src/lib/pairing.ts`, `src/components/DishIllustration.tsx`. Si este documento y el código divergen, gana el código y se corrige este archivo.

---

## 1. Principios

1. **Luz y tinta.** El tema claro (por defecto) es blanco cálido con texto casi negro; el oscuro es bar de noche (casi negro cálido). Nada de crema opaca ni de vidrio esmerilado.
2. **El color de la cerveza manda.** El SRM del estilo tiñe la cabecera de la ficha, el vaso y las barras de intensidad. La interfaz se calla para dejarlo brillar.
3. **Ámbar para actuar, verde para señalar.** El ámbar cerveza rellena botones y chips activos (siempre con borde de tinta: sobre blanco solo da 2:1). El verde es texto de acento, links y foco.
4. **Fichas, no cristales.** Las superficies son planas, con borde de tinta y sombra dura desplazada. Se "levantan" al pasar el cursor.
5. **Voz de barra.** Textos cortos, cercanos y con humor paisa; lo técnico vive en la «Ficha técnica».
6. **Contraste primero.** Si un color no cumple AA en su rol, no se usa.

---

## 2. Tokens de color

Definidos en `@theme` (oscuro, por defecto) y `html[data-theme='light']` en `src/index.css`. Se usan como `bg-sb-*`, `text-sb-*`, `border-sb-*`. No se escriben clases `amber`, `zinc`, `gray` ni `stone` para el chrome de la UI.

| Token | Claro | Oscuro | Rol |
| --- | --- | --- | --- |
| `sb-bg` | `#fffbf2` | `#14100b` | Fondo de app |
| `sb-title` | `#1a1208` | `#fff4de` | Títulos |
| `sb-text` | `#241a0e` | `#f6ead2` | Texto principal |
| `sb-body` | `#45372a` | `#dccdb0` | Párrafos |
| `sb-muted` | `#6b5a45` (6.4:1) | `#b3a288` (7.6:1) | Etiquetas y metadatos |
| `sb-accent` | `#0f7b4a` (5.1:1) | `#3dd68c` (10:1) | Texto de acento, links, «→ porqué» |
| `sb-brand` / `sb-brand-hover` | `#f5a300` / `#ffb81f` | `#ffb300` / `#ffc43d` | Relleno de botones y chips activos |
| `sb-on-brand` | `#1a1208` (8.9:1) | `#1a1208` (10.3:1) | Texto sobre `sb-brand` |
| `sb-ink` | `#1a1208` | `#000000` | Borde y sombra dura de botones y chips |
| `sb-focus` | `#0f7b4a` | `#3dd68c` | Anillo de foco |
| `sb-border` / `sb-border-strong` | tinta 20 % / 85 % | crema 18 % / 60 % | Bordes suaves y fuertes |
| `sb-fill` / `sb-fill-strong` | tinta 4 % / 8 % | crema 6 % / 12 % | Pistas |

Variables de ficha (no son tokens de Tailwind): `--sb-card` (`#ffffff` / `#211a13`), `--sb-card-edge`, `--sb-card-shadow`, `--sb-glass-outline` (contorno del vaso).

### 2.1 Escala SRM (color dinámico)

Definida en `src/lib/srm.ts` (`srmToColor(srmMid(rango))`). Es dato, no paleta: pinta el líquido del vaso, la franja y el fondo de la cabecera de la ficha (`color-mix` al 20 % sobre `--sb-card`) y los segmentos de `SensoryBars`.

### 2.2 Platos

`DISH_CATEGORIES` (`src/lib/pairing.ts`) da a cada categoría amplia del JSON un `tint` plano (carne `#ffcfb3`, queso `#ffe38a`, postre `#ffc6d9`, marisco `#b5ecea`). `DISH_TYPES` + `dishType(dish)` derivan del nombre 13 tipos con icono Lucide (Comida rápida, Para picar, Guisos, Pollo y aves, Cerdo y embutidos, Res y cordero, Ceviche y sushi, Mariscos, Pescado, Quesos, Chocolate y café, Frutas, Tortas y dulces); son los chips de la home y la etiqueta de cada tarjeta. Los platos locales llevan `local: true` y se marcan con la insignia "Paisa".

---

## 3. Superficies y elevación

| Nivel | Receta | Ejemplo |
| --- | --- | --- |
| **0 · Papel** | `bg-sb-bg` | App, body |
| **1 · Ficha** | `glass-panel` · `rounded-2xl` | Tarjetas, cabecera, paneles |

`glass-panel` es historicamente un nombre: hoy es una ficha plana.

```css
background: var(--sb-card);
border: 1.5px solid var(--sb-card-edge);
box-shadow: 3px 3px 0 0 var(--sb-card-shadow); /* sombra dura, sin blur */
```

`glow-hover` levanta la ficha (`translate(-1px,-1px)` y sombra de 5 px). Se desactiva con `prefers-reduced-motion`.

No se anidan fichas dentro de fichas: lo técnico se separa con líneas finas (`divide-y divide-sb-border`) o espacio.

---

## 4. Tipografía

| Rol | Familia | Notas |
| --- | --- | --- |
| Títulos y nombres de estilo | **Fraunces Variable** (`font-serif`) | Peso 500–700; el hero usa `text-5xl`→`text-7xl`, `leading-[1.05]` |
| Interfaz, datos y lectura | **Inter Variable** (`font-sans`) | Cuerpo `text-base` con `leading-relaxed` |
| Cita "Por qué funciona" | Fraunces, `text-lg` | Con barra `border-l-4 border-sb-brand` |
| Etiqueta | Inter, `text-xs` | `font-bold`, `tracking-widest`, `uppercase`, `text-sb-accent` |

Ambas fuentes vienen de `@fontsource-variable` con subconjunto latino. `tabular-nums` en toda cifra (IBU, SRM, ABV, intensidades).

---

## 5. Componentes clave

* **Tarjeta de pareja** (`PairingResultCard`): ilustración del plato, tipo (+ insignias "Paisa" y «★ La favorita» si es el maridaje estrella del estilo), nombre en serif, "Pídete una [cerveza]", «→ porqué» en verde y el vaso real del estilo sobre un halo del color SRM. **Sin afinidad**: casi todo es 4–5, así que solo sirve para ordenar. Los porqués genéricos («Maridaje estrella», «Sugerencia general») no se muestran.
* **Pareja del día** (`DailyPairing`): ficha grande «Hoy va» a la derecha del hero (debajo del buscador en móvil): plato grande + vaso, tipo, «con una [cerveza]», porqué, botón «Ver la cerveza» y «Otra ↻». Sale de los platos paisas y favoritos de la edición; estable durante el día.
* **Ilustración de plato** (`DishIllustration`): SVG de 100×100 con plato y dibujo plano elegido por palabras del nombre (hamburguesa, pollo, salchicha, cerdo, guiso, empanada, arepa, pizza, camarón, mejillones, ceviche, chocolate, helado, fruta…); si no hay coincidencia, el dibujo de su categoría. Trazo de tinta `#1c130c`; sin imágenes ni emoji.
* **Tarjeta de estilo** (`StyleCard`): vaso en su color, código discreto, nombre en serif, rasgos y «Va con» + 3 platos. Única tarjeta de estilo en toda la app.
* **Una sola experiencia**: sin pestañas de modo. La home busca platos y estilos a la vez (dos bloques); `/estilos` lista el catálogo completo; la ficha tiene «Ficha técnica» plegable que recuerda su estado.
* **Intensidad sensorial** (`SensoryBars`): 6 filas con 5 segmentos del color de la cerveza (admite medios puntos), valor `n/5` y `aria-label`.
* **Botón principal** (`btn-accent`): ámbar, texto tinta, borde de 2 px `sb-ink` y sombra dura de 3 px; se levanta al hover y se hunde al presionar (sin movimiento con `prefers-reduced-motion`).
* **Chips de filtro** (`FilterChip`): píldoras `min-h-11` con borde fuerte y fondo de ficha; el activo es ámbar con borde y sombra de tinta. En móvil van en una fila con scroll horizontal (`scroll-row`, snap y desvanecido a la derecha); desde `sm` se reparten en líneas. El chip "Paisa" va primero.

---

## 6. Forma y layout

| Token | Valor | Uso |
| --- | --- | --- |
| `rounded-md` | 6 px | Insignias pequeñas |
| `rounded-xl` | 12 px | Miniatura de plato |
| `rounded-2xl` | 16 px | Fichas |
| `rounded-full` | — | Chips y botones |

Contenedor: `mx-auto w-full max-w-6xl px-4 sm:px-6`. Ritmo vertical amplio (`mt-10` entre secciones). Alturas táctiles mínimas de 44 px.

---

## 7. Movimiento

Framer Motion con componentes `m.*` y `LazyMotion` (las animaciones cargan después del primer pintado; sin animaciones de layout), curva `ease: [0.25, 1, 0.5, 1]`. Entradas de 0.4–0.5 s, escalonadas ≤ 0.04 s por tarjeta; los segmentos de `SensoryBars` aparecen al entrar en pantalla.

Obligatorio: `useReducedMotion()` en cada componente animado (`initial={false}`) y, en CSS, `@media (prefers-reduced-motion: reduce)` apaga burbujas, espuma, scroll suave y el movimiento de `glow-hover`.

---

## 8. Accesibilidad

* Foco visible: `focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none` en todo elemento interactivo.
* Roles ARIA en pestañas (`tablist`/`tab`), navegación con flechas y atajo `/` para buscar.
* Contraste medido (WCAG), todos AA o mejor:

| Combinación | Ratio |
| --- | --- |
| Claro: `sb-muted` sobre `sb-bg` / ficha | 5.75 / 6.27 |
| Claro: `sb-accent` sobre `sb-bg` / ficha | 5.33 / 5.82 |
| Claro: `sb-on-brand` sobre `sb-brand` | 4.86 |
| Oscuro: `sb-muted` sobre `sb-bg` / ficha | 6.58 / 6.08 |
| Oscuro: `sb-accent` sobre ficha | 8.29 |
| Oscuro: `sb-on-brand` sobre `sb-brand` | 8.78 |

---

## 9. Voz

Modo casual: cercana, con humor de barra y sin pose de sommelier ("¿Qué hay en la mesa?", "Pídete una…", "Ese estilo no está en la carta"). Modo catálogo: técnica y sobria. Evitar la caricatura: un guiño por pantalla es suficiente.

**BJCP en voz baja:** la interfaz habla de "estilos" y "ediciones". La palabra BJCP solo aparece donde trabaja un juez: la insignia del código de estilo en la ficha, el panel "2015 vs 2021" y el pie del modo Estilos. Se conserva en metadatos y `llms.txt` para buscadores. El selector de edición 2015 · 2021 está siempre a mano, sin la palabra BJCP.

---

## 10. Anti-patrones

* ❌ Volver al "vidrio": `backdrop-blur`, degradados dorados y glows difusos.
* ❌ Clases `amber`/`zinc`/`gray`/`stone` para el chrome; usar tokens `sb-*`.
* ❌ Emoji o imágenes pesadas como ilustración de plato.
* ❌ Fichas dentro de fichas.
* ❌ Títulos en sans pesado: los nombres de cerveza y el hero van en Fraunces.
* ❌ Un segundo color de marca: el único color libre es el SRM de la cerveza.
