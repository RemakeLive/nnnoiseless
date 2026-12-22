# Sistema de diseño de la GUI

Extraído de una captura de referencia (852 × 562 px) de un plugin granular.
Los colores se midieron por muestreo de píxeles; las medidas se tomaron sobre
la captura y se multiplicaron por **1.4** para que el texto (7 px en la imagen)
sea legible. Lo que no se pudo medir está marcado como *decisión*.

La fuente de verdad en código es [`crates/tokens`](crates/tokens/src/lib.rs).
Si un valor cambia, cambia ahí y después en este documento.

## Uso

```sh
cd gui
cargo run --release -- entrada.wav                # aplicación
cargo run -p gui-widgets --example gallery         # catálogo de componentes
GUI_SNAPSHOT_DIR=/tmp/shots cargo test             # tests y capturas PNG
```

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

Ventana de referencia: 1200 × 800. Rejilla: cabecera, escenario a todo el ancho
y dos filas de dos paneles iguales.

## 5. Componentes

Cada uno vive en su archivo dentro de `crates/widgets/src` y no conoce el audio:
recibe números normalizados, textos y mensajes.

| Componente | Archivo | En la referencia | Estados |
|---|---|---|---|
| Panel | `panel.rs` | Tarjetas | — |
| Botón cápsula | `button.rs` | PRESETS, MONITOR | normal, hover, inactivo |
| Botón principal | `button.rs` | REVERSE | normal, hover, inactivo |
| Botón de icono | `icon.rs` | LOAD, SAVE, RECORD | normal, hover, inactivo |
| Segmentado | `segmented.rs` | DRONE / EVENT | elegido, normal, inactivo |
| Cápsula de valor | `text.rs` | 478.88 MS | — |
| Knob grande y pequeño | `knob.rs` | GRAIN LENGTH, SMOOTHNESS | reposo, arrastre |
| Onda con marcadores | `waveform.rs` | Escenario | vacía, con datos, con fantasma |
| Medidor con fader | `meter.rs` | INPUT / OUTPUT | reposo, arrastre |
| Progreso | `progress.rs` | PLAYBACK SPEED | — |
| Selector | `select.rs` | Random Walk | normal, hover, abierto |
| Dock | `dock.rs` | RECORD / CLEAR / LEARN | — |

**Knob.** Arco de 252° que empieza en 144° (abajo a la izquierda), con extremos
redondos. En cero no se dibuja arco.

**Onda.** Tres capas simétricas: pico con `WAVE`, más dos capas blancas
translúcidas que aclaran el centro.

**Interacción de knob y fader** (compartida en `drag.rs`): arrastrar cambia el
valor (200 px recorren el rango del knob), la rueda avanza un paso y el doble
clic restaura el valor inicial.

## 6. Qué no se copió

- El nombre y la medusa: son la marca del producto original.
- Los puntos de paginación bajo TRANSPOSE: ningún control los necesita.
- MONITOR y PLAY: la GUI todavía no reproduce audio.

## 7. Accesibilidad: límites conocidos

- El texto blanco sobre la zona cian del botón principal tiene poco contraste.
  La etiqueta va centrada, sobre el tramo medio.
- Los knobs y faders no se pueden manejar con teclado: el canvas de iced 0.14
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
| `gui-engine` | Adaptadores RNNoise y WAV | iced, `widgets` |
| `nnnoiseless-gui` | Vistas y conexión de todo | — |

**Puertos** (`core/src/ports.rs`): `Denoiser` y `AudioStore`. Para añadir un
motor se implementa `Denoiser` en `gui-engine` y se cambia una línea de `main.rs`.

**Sesión** (`core/src/session.rs`): máquina de estados pura. Recibe un `Event`,
cambia su estado y devuelve como mucho un `Effect`; la app lo ejecuta en un hilo.
Cada trabajo lleva un id, así que un resultado cancelado o viejo se descarta.

**Escala.** En `core` el audio siempre es ±1.0. Solo el adaptador de RNNoise
convierte a ±32768.
