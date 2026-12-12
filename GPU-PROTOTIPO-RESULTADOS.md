# RNNoise en GPU con Vulkan y wgpu

**Veredicto del 12 de diciembre de 2026 — Mantener la CPU para streaming. Reservar la GPU para lotes offline grandes y dejar el prototipo fuera de la API.** En la Tesla T4, el modelo base ganó frente a ocho hilos SIMD con 32 flujos (1,65×) y 128 flujos (2,58×). En mono sincronizado por trama, la GPU tardó **10,63 veces** lo que tardó la CPU. Vulkan funcionó y la diferencia máxima en las 23 salidas del modelo base fue de 3,28 × 10⁻⁶.

Solo justificaría continuar con un backend opcional si hay trabajo real para reunir decenas de secuencias y una T4 disponible. Antes de integrarlo mediría el proceso completo de audio. Este ensayo empieza con características ya calculadas y termina con las ganancias y la probabilidad de voz. La extracción de características, FFT, filtrado, reconstrucción, E/S de audio y espera hasta llenar el lote quedan fuera. Por tanto, 2,58× se refiere exclusivamente a la etapa RNN con transferencias.

## Lotes offline

Medianas en **ms por lote completo** de B flujos de 128 tramas cada uno. El modelo base es `src/weights.rnn` v1 con d/v/n/s = 24/24/48/96. El grande es `training/variant-large.rnn` v2 con 24/24/48/160. Cada cociente divide el tiempo de CPU entre el de GPU. **Más de 1 favorece a la GPU.** La referencia es la CPU de ocho hilos cuando hay varios flujos y un hilo en mono.

| Modelo | B | CPU 1 hilo | CPU 8 hilos | GPU | 1 hilo / GPU | Referencia / GPU | Rango por proceso |
|---|---:|---:|---:|---:|---:|---:|---:|
| Base | 1 | 1,661 | — | 4,786 | 0,35 | 0,35 | 0,34–0,35 |
| Base | 8 | 13,931 | 2,541 | 4,751 | 2,93 | 0,53 | 0,53–0,53 |
| Base | 32 | 55,324 | 8,316 | 5,050 | 10,95 | 1,65 | 1,63–1,67 |
| Base | 128 | 228,438 | 33,021 | 12,776 | 17,88 | 2,58 | 2,37–2,81 |
| Grande | 1 | 3,029 | — | 6,902 | 0,44 | 0,44 | 0,36–0,45 |
| Grande | 8 | 24,456 | 5,594 | 5,733 | 4,27 | 0,98 | 0,95–1,06 |
| Grande | 32 | 97,717 | 16,007 | 13,479 | 7,25 | 1,19 | 1,21–1,28 |
| Grande | 128 | 396,838 | 55,766 | 29,597 | 13,41 | 1,88 | 1,23–1,91 |

Con ocho flujos del modelo base, comparar solo con un hilo sugeriría una ganancia de 2,93×. Al repartir el mismo trabajo, la CPU acaba en 2,541 ms frente a 4,751 ms de GPU. El modelo grande queda cerca del empate con ocho flujos y el ganador cambia entre procesos. **Con 32 flujos, la GPU supera por primera vez a ocho hilos en las tres ejecuciones de ambos modelos.** No se midieron tamaños intermedios.

La dispersión importa en el modelo grande. Para B=128 la mediana de GPU por proceso varió de 29,291 a 46,828 ms. El rango de la última columna resume cocientes por proceso. El cociente conjunto usa dos medianas calculadas sobre las 45 muestras de cada método por separado, por lo que puede caer fuera de ese rango, como en el grande con B=32.

## Streaming mono

Se alimentaron las mismas 128 tramas consecutivas de B=1, conservando los estados recurrentes en GPU. Se reinician solo al empezar cada secuencia. Cada trama exige subir 42 valores, ejecutar la RNN y recuperar 23 valores antes de enviar la siguiente. En CPU se llama a `compute` una vez por trama. La tabla divide la mediana del tiempo de las 128 tramas entre 128.

| Modelo | CPU µs/trama | GPU con un envío por trama µs/trama | GPU con un envío por secuencia µs/trama | Sobrecoste estimado µs/trama | GPU / CPU en streaming |
|---|---:|---:|---:|---:|---:|
| Base | 13,144 | 139,699 | 37,387 | 102,311 | 10,63× |
| Grande | 24,791 | 147,203 | 53,924 | 93,279 | 5,94× |

El sobrecoste es la diferencia de medianas de GPU antes del redondeo, dividida entre 128. Incluye los envíos, las transferencias pequeñas, el acceso al estado entre envíos, el mapeo y la sincronización adicionales. No aísla el coste de una barrera Vulkan. Incluso con una sola entrega por secuencia la GPU pierde en mono.

Son promedios por trama dentro de ráfagas consecutivas. No se simularon las pausas de 10 ms entre llegadas ni se midieron latencias de cola. Acumular 128 tramas requiere 1,28 s de señal a 48 kHz y 480 muestras por trama, lo que descarta ese modo para respuesta inmediata.

## Exactitud

Se procesaron en orden las 12 secuencias completas de validación de 2.000 tramas, cada una desde estado cero. Se compararon las 22 ganancias y la probabilidad de voz de **todas** las tramas frente a Rust SIMD. Se calculó la diferencia absoluta en `f64` entre salidas `f32`. El binario aborta ante valores no finitos, máximo superior a 10⁻³ o media superior a 10⁻⁵. Esos umbrales son criterios de esta prueba.

| Modelo y ejecución | Valores comparados | Máximo absoluto | Media absoluta |
|---|---:|---:|---:|
| Base v1, secuencias completas | 552.000 | 3,2783 × 10⁻⁶ | 6,8508 × 10⁻⁸ |
| Grande v2, secuencias completas | 552.000 | 2,6226 × 10⁻⁶ | 6,9921 × 10⁻⁸ |
| Base v1, B=128 | 376.832 | 1,6093 × 10⁻⁶ | 4,2939 × 10⁻⁸ |
| Grande v2, B=128 | 376.832 | 1,4901 × 10⁻⁶ | 4,4420 × 10⁻⁸ |
| Base v1, mono por trama | 2.944 | 5,0664 × 10⁻⁷ | 6,5101 × 10⁻⁸ |
| Grande v2, mono por trama | 2.944 | 5,3644 × 10⁻⁷ | 5,7752 × 10⁻⁸ |

Cada lote cronometrado se verificó en la primera ronda de calentamiento y en la última ronda medida. Los CSV incluyen también los errores para B=1, 8 y 32. Las cifras de la tabla se repitieron en los tres procesos por modelo. Esta comparación comprueba la inferencia, sin evaluar calidad acústica.

## Qué se midió

El [binario experimental](gpu/src/main.rs) está en un crate independiente con su propio `Cargo.lock`. El punto de partida fue `ea5f01382aae10604fd14fa8b0e6141674add082` en `gpu-prototype`. La API y las dependencias del crate principal siguen intactas.

- **CPU**. [El adaptador local](gpu/src/cpu.rs) compila directamente `src/rnn.rs`, `src/util.rs` y `src/simd.rs`. Ejecuta `RnnState::compute` con el detector de kernels del proyecto, que seleccionó AVX2+FMA. Se midieron un hilo y un grupo persistente de ocho hilos de Rayon que reparte las secuencias. En mono solo hay trabajo para un hilo. Las dos rutas de CPU dieron salidas idénticas.
- **GPU**. El cargador Rust valida v1 y v2. Los pesos `i8` se expanden a `f32` con escala 1/256 y quedan residentes. El [shader WGSL](gpu/src/rnn.wgsl) calcula la capa densa, las tres GRU con reinicio antes del producto recurrente del candidato y las dos cabezas de salida. Usa la aproximación tabulada de Rust. El generador desenrolla los productos matriz-vector según los tamaños del modelo. El tiempo avanza en serie dentro de cada grupo de trabajo y cada grupo procesa una secuencia independiente. Las invocaciones calculan neuronas en paralelo y comparten estados mediante barreras.
- **Datos**. Lectura de `val.f32` fuera del clon. De cada fila de 65 valores `f32` little-endian se toman los primeros 42. Para medir tiempos se eligen 128 segmentos disjuntos de 128 tramas. El segmento `i` empieza en la trama `128 × floor(i/12)` de la secuencia `i mod 12`, contando desde cero. Cada lote usa los primeros B segmentos. Son 128 estados independientes que proceden de 12 secuencias fuente. No se utilizó el conjunto de prueba.
- **Cronómetro**. Tiempo de pared con `Instant`, desde las características contiguas en memoria del host hasta las 23 salidas por trama en memoria del host. Cada llamada offline incluye la puesta a cero del estado. La [ruta Vulkan](gpu/src/vulkan.rs) incluye `write_buffer`, grabación de comandos, envío, cómputo, copia al búfer de lectura, mapeo, espera bloqueante, copia al vector Rust y desmapeo. En B=128 son 2.752.512 bytes de entrada y 1.507.328 de salida. No se solapan lotes. Se excluyen lectura y preparación de datos, creación de estados y búferes, carga de pesos, compilación, inicialización, verificación e impresión.
- **Repeticiones**. Tres procesos por modelo, alternando base y grande. Cada proceso primero verifica las secuencias largas y luego ejecuta B=1, 8, 32, 128 y mono por trama. Por caso hay tres rondas de calentamiento y 15 cronometradas, rotando el orden de los métodos. Se conservan las 45 observaciones por método y caso, sin descartar valores extremos. Las tablas usan la mediana conjunta y los cocientes de medianas. El rango muestra el mínimo y máximo de esos cocientes calculados por proceso, sin interpretación de intervalo de confianza.

## Entorno y límites

Ubuntu 22.04.5 LTS, Rust 1.100.0, perfil `release` con LTO fino y una unidad de generación de código, sin `RUSTFLAGS` adicionales. La VM expone ocho CPU lógicas Intel Xeon Platinum 8259CL a 2,50 GHz. Sin fijar afinidad ni frecuencias.

**Vulkan funcionó en la Tesla T4** con `wgpu 26.0.1`, ICD de NVIDIA, controlador 580.196.07 y API del dispositivo 1.4.312. `vulkaninfo` dio un error X11 `BadMatch` al intentar crear una ventana con el entorno original. Se ejecutó sin `DISPLAY` y con directorio privado para `XDG_RUNTIME_DIR`. El programa solo acepta GPU discretas Vulkan. No se usaron CUDA ni adaptadores de software. Tras la última ejecución, `nvidia-smi` confirmó 0 MiB en uso y ningún proceso en la GPU.

| Límite informado por wgpu | Adaptador | Solicitado al dispositivo |
|---|---:|---:|
| Invocaciones por grupo | 1.024 | 256 |
| Memoria compartida por grupo en bytes | 49.152 | 16.384 |
| Bytes por enlace de almacenamiento | 2.147.483.647 | 134.217.728 |
| Grupos por dimensión | 65.535 | 65.535 |

El prototipo limita d, v, n y s a 256 neuronas cada uno. Usa 96 invocaciones por grupo en el modelo base y 160 en el grande. Las capas más estrechas dejan parte del grupo inactivo. Un único flujo usa un grupo incluso si hay muchas tramas pendientes. Para B=128 se lanzan 128 grupos en un envío.

## Reproducción

Desde la raíz del clon, para recalcular las tablas con las [muestras guardadas](gpu/results) basta con `python3 gpu/summary.py gpu/results`. Cada CSV conserva la salida estándar del binario. Las líneas con `#` contienen el entorno y las comprobaciones de exactitud. Los tiempos están en nanosegundos por lote completo, también para las 128 llamadas del caso `stream`.

Estos comandos de Bash guardan una serie nueva en `gpu/target/repeticion` y conservan las muestras originales.

```bash
cd /home/ubuntu/repos/nnnoiseless-gpu-proto
set -eo pipefail
unset DISPLAY
export VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/nvidia_icd.json
export XDG_RUNTIME_DIR="$PWD/gpu/target/xdg"
mkdir -m 700 -p "$XDG_RUNTIME_DIR"
export RAYON_NUM_THREADS=8
cache=/home/ubuntu/repos/nnnoiseless/training/cache/val.f32
out=gpu/target/repeticion
rustc -V
lscpu
nvidia-smi
vulkaninfo --summary
sha256sum src/weights.rnn training/variant-large.rnn "$cache"
cargo build --manifest-path gpu/Cargo.toml --release --locked
bin=gpu/target/release/rnnoise-gpu-bench
mkdir -p "$out"
for i in 1 2 3; do
    "$bin" src/weights.rnn "$cache" > "$out/base-$i.csv"
    "$bin" training/variant-large.rnn "$cache" > "$out/large-$i.csv"
done
python3 gpu/summary.py "$out"
nvidia-smi
```

| Entrada | SHA-256 |
|---|---|
| `src/weights.rnn` | `e6de5fbfadf7ec91d1b24d6a6ccfd0290cb4d8bf555c5eab3ce41506f67a58b1` |
| `training/variant-large.rnn` | `40a0bb76ccff3187ac65b0245070ff301e8c247725e0d9e76d1072b3974cb92f` |
| `val.f32` | `e1c5acd1c8d757d8777d964f170a0abb67390474b5050d4f9be6e139d028922f` |
