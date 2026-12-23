# Sistema de diseño de la GUI

Extraído de una captura de referencia (852 × 562 px) de un plugin granular.
Los colores se midieron por muestreo de píxeles; las medidas se tomaron sobre
la captura y se multiplicaron por **1.4** para que el texto (7 px en la imagen)
sea legible. Lo que no se pudo medir está marcado como *decisión*.

La fuente de verdad en código es [`crates/tokens`](crates/tokens/src/lib.rs).
Si un valor cambia, cambia ahí y después en este documento.

Para instalar y usar la aplicación, ver [README.md](README.md).

## 1. Principios

1. **El audio es lo único brillante.** Fondo casi negro, controles apagados; el
   gradiente queda reservado para señal, valor y acción principal.
2. **El color significa cantidad.** Cian es el extremo frío y magenta el
   intenso. No se usa como decoración.
3. **Todo control muestra su valor exacto** en una cápsula, no solo su posición.
4. **Sin sombras.** La profundidad sale de tres niveles: fondo, panel, control.

## 2. Color

| Token | Hex | Uso |
|---|---|---|
| `BACKGROUND` | `#1C1B29` | Ventana y dock |
| `PANEL_TOP` → `PANEL_BOTTOM` | `#202334` → `#251C2F` | Relleno vertical de paneles |
| `PANEL_BORDER` | `#2D2C40` | Borde de 1 px (*decisión*) |
| `CONTROL` | `#32324E` | Cápsulas, botones, pista de los knobs |
| `CONTROL_ACTIVE` | `#494E6C` | Segmento elegido, hover |
| `TEXT` | `#FFFFFF` | Etiquetas y valores |
| `TEXT_MUTED` | `#A3A3B8` | Metadatos (*decisión*, por contraste) |
| `TEXT_DISABLED` | `#6B6B83` | Controles inactivos |
| `SCRIM` | `#12111B` al 80 % | Oscurece la ventana detrás de un diálogo |

### Gradientes

| Token | Paradas | Uso |
|---|---|---|
| `VALUE` | `#69C1DC` → `#AC70B0` → `#D71C8C` | Knobs (vertical), medidores, progreso, botón principal |
| `WAVE` | `#EC43F5` `#D74FF7` `#CC80F7` `#7F75FB` `#617EFC` `#43C3F7` `#28F6FC` | Onda, de izquierda a derecha |

En los knobs el cian queda arriba y el magenta abajo. En horizontal, el cian va
a la izquierda.

## 3. Tipografía

| Rol | Familia | Tamaño | Peso |
|---|---|---|---|
| Título | Sans del sistema | 28 | Black, mayúsculas |
| Etiqueta | Monoespaciada del sistema | 11 | Bold, mayúsculas |
| Valor | Monoespaciada del sistema | 12 | Bold |
| Metadato | Monoespaciada del sistema | 11 | Normal |

La monoespaciada evita que los números bailen al girar un knob. No se incrusta
ninguna fuente: no se puede identificar con certeza la de la captura.

## 4. Espacio y forma

| Token | px | Uso |
|---|---|---|
| `space::XS / S / M / L / XL` | 4 / 8 / 12 / 20 / 28 | L entre paneles, XL margen de ventana |
| `radius::PANEL` | 10 | Paneles |
| `radius::PILL` | 15 | Cápsulas (mitad de su altura) |
| `size::CONTROL` | 30 | Alto de cápsulas y botones |
| `size::ICON` | 32 | Diámetro de botones de icono |
| `size::KNOB_L / KNOB_S` | 108 / 60 | Diámetro de los knobs |
| `size::KNOB_STROKE` | 8 | Grosor del arco |
| `size::DIALOG` | 640 | Ancho de un diálogo |

Ventana de referencia: 1280 × 860. Rejilla: cabecera, escenario a todo el ancho y
cinco paneles numerados en el orden en que los recorre la señal: ecualizador,
modelo, reducción, ajuste fino y niveles.

## 5. Componentes

Cada uno vive en su archivo dentro de `crates/widgets/src` y no conoce el audio:
recibe números normalizados, textos y mensajes.

| Componente | Archivo | En la referencia | Estados |
|---|---|---|---|
| Panel y sección con título | `panel.rs` | Tarjetas | — |
| Curva de ecualización | `eq.rs` | Propio | normal, hover, arrastre, inactivo |
| Botón cápsula | `button.rs` | PRESETS, MONITOR | normal, hover, inactivo |
| Botón principal | `button.rs` | REVERSE | normal, hover, inactivo |
| Botón de icono | `icon.rs` | LOAD, SAVE, RECORD | normal, hover, inactivo |
| Segmentado | `segmented.rs` | DRONE / EVENT | elegido, normal, inactivo |
| Cápsula de valor | `text.rs` | 478.88 MS | — |
| Knob grande y pequeño | `knob.rs` | GRAIN LENGTH, SMOOTHNESS | reposo, arrastre, inactivo |
| Onda con marcadores | `waveform.rs` | Escenario | vacía, con datos, con fantasma |
| Medidor con fader | `meter.rs` | INPUT / OUTPUT | reposo, arrastre |
| Progreso | `progress.rs` | PLAYBACK SPEED | — |
| Selector | `select.rs` | Random Walk | normal, hover, abierto |
| Diálogo | `modal.rs` | Propio | — |
| Dock | `dock.rs` | RECORD / CLEAR / LEARN | — |

**Knob.** Arco de 252° que empieza en 144° (abajo a la izquierda), con extremos
redondos. En cero no se dibuja arco.

**Onda.** Tres capas simétricas: pico con `WAVE`, más dos capas blancas
translúcidas que aclaran el centro. La altura sigue `amplitud ^ 0.6` para que se
vean a la vez el ruido débil y la voz. El escenario apila entrada y salida; la
entrada queda atenuada detrás de la salida, así que la diferencia es lo eliminado.

**Inactivo.** Un control que el modelo elegido ignora se atenúa y no responde.

**Interacción de knob y fader** (compartida en `drag.rs`): arrastrar cambia el
valor (200 px recorren el rango del knob), la rueda avanza un paso y el doble
clic restaura el valor inicial.

## 6. Qué no se copió

- El nombre y la medusa: son la marca del producto original.
- Los puntos de paginación bajo TRANSPOSE: ningún control los necesita.
- PLAY: la GUI permite escuchar el micrófono en vivo, pero no reproduce archivos.

## 7. Accesibilidad: límites conocidos

- El texto blanco sobre la zona cian del botón principal tiene poco contraste.
  La etiqueta va centrada, sobre el tramo medio.
- Los knobs, faders y puntos del ecualizador no se pueden manejar con teclado: el canvas de iced 0.14
  no recibe foco.

## 8. Arquitectura

```text
tokens ◄── widgets ◄──┐
                      app  (raíz de composición: iced, diálogos, hilos)
core ◄──── engine ◄───┘
  ▲                   │
  └───────────────────┘
```

| Crate | Contiene | No puede depender de |
|---|---|---|
| `gui-tokens` | Colores, medidas y gradientes como datos | nada externo |
| `gui-widgets` | Componentes iced | `core`, `engine`, `nnnoiseless` |
| `gui-core` | Audio, ajustes, sesión y puertos | iced, `nnnoiseless`, E/S |
| `gui-engine` | Catálogo de modelos, WAV y tarjeta de sonido | iced, `widgets` |
| `nnnoiseless-gui` | Vistas y conexión de todo | — |

**Puertos** (`core/src/ports.rs`): `Denoiser` (modelos), `AudioStore` (archivos),
`LiveHost` (micrófono y altavoces) y `CableHost` (cables virtuales). Para añadir un modelo basta una entrada en
`engine/src/models.rs`; la interfaz lo muestra sin cambios.

**Sesión** (`core/src/session.rs`): máquina de estados pura. Recibe un `Event`,
cambia su estado y devuelve como mucho un `Effect`; la app lo ejecuta en un hilo.
Cada trabajo lleva un id, así que un resultado cancelado o viejo se descarta.

**Cadena de señal**, idéntica en vivo y con archivos:

```text
entrada → ganancia → ecualizador → modelo → ganancia → salida
```

**Tiempo real** (`core/src/live.rs`): los callbacks de audio solo mueven muestras
por colas sin bloqueo; todo lo demás ocurre en el hilo del trabajo. Los modelos
entregan la salida alineada con la entrada, por eso cada columna de la pantalla
compara el mismo instante. Al cambiar de modelo se vacía el anterior antes de
seguir, y la alineación se conserva.

**Cables virtuales** (`engine/src/cables.rs`): un solo adaptador habla el protocolo de
PulseAudio, que PipeWire también entiende. El servidor es el dueño de los cables, y la
app los reconoce por su nombre al arrancar. No aparecen en las listas de dispositivos,
porque elegirlos ahí podría crear un bucle.

**Escala.** En `core` el audio siempre es ±1.0. Solo el adaptador de RNNoise
convierte a ±32768.
