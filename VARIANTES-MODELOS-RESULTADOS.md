# Variantes de tamaño de RNNoise

**Recomiendo `balanced` para uso general, `fast` cuando el coste importa y `best` solo como opción objetiva de máxima calidad medida.** El modelo grande alcanza la mayor SI-SDR media en las dos suites, pero la ganancia sobre balanced es pequeña para su coste. La selección de pesos quedó fijada en validación y se confirmó en una única pasada de prueba por modelo y caso, sin ajustes posteriores.

| Decisión | Evidencia de validación | Confirmación en prueba |
|---|---|---|
| Fast | −43,94 % de MAC y −14,89 % de tiempo de CLI frente al original. +0,598 dB de SI-SDR. | +0,606 dB frente al original, con 67 victorias de 72. Cede 0,167 dB frente a balanced. |
| Balanced | +0,627 dB de SI-SDR y 71 victorias de 72 frente al original con los mismos MAC. | +0,774 dB de SI-SDR y +0,698 dB de SNR. Gana las 72 mezclas en ambas métricas. |
| Best | +0,145 dB de SI-SDR y +0,141 dB de SNR frente a balanced, con 83,32 % más MAC. | +0,123 y +0,109 dB respectivamente, con 60 y 58 victorias de 72. La CLI tarda un 29,25 % más que con el original. |

Al comparar tiempo mediano y SI-SDR media, fast, balanced y la grande forman la frontera de Pareto en ambas suites. El salto de fast a balanced aporta sobre todo regularidad. El último salto aporta una mejora medible, con 15 derrotas de SI-SDR frente a balanced en validación y 12 en prueba. En la pausa del caso 17 de prueba el residual de la grande subió de −71,89 a −59,68 dBFS frente a balanced. No hay evidencia perceptual para valorar esas décimas de dB como una mejora material; por eso `best` es una opción explícita y no la recomendación general. El T4 anterior tiene la menor pérdida de características y el menor ECM VAD, pero pierde fidelidad media con respecto al original en las dos suites.

## Resultados de audio y paridad

Las [85 observaciones de validación](training/results/variants/validation.jsonl) y las [85 de prueba](training/results/variants/test.jsonl) usaron el mismo ejecutable release y el mismo extractor. Comprobé que los identificadores de bloques de ambas suites no se solapan para ninguna de las tres fuentes. Las medias de SI-SDR y SNR de la tabla corresponden a las 72 mezclas con voz y ruido. Las columnas G/P cuentan victorias y derrotas contra el original, sin empates entre modelos distintos. El peor Δ incluye el índice de caso entre paréntesis.

| Suite | Modelo | SI-SDR dB | G/P | Peor Δ | SNR dB | G/P | Peor Δ |
|---|---|---:|---:|---:|---:|---:|---:|
| Validación | Original | 12,011 | — | — | 12,421 | — | — |
| Validación | T4 anterior | 11,824 | 16/56 | −1,191 (71) | 12,223 | 17/55 | −1,196 (71) |
| Validación | Balanced | 12,638 | 71/1 | −0,018 (70) | 13,004 | 71/1 | −0,022 (70) |
| Validación | Fast | 12,609 | 67/5 | −0,304 (24) | 12,981 | 67/5 | −0,282 (24) |
| Validación | Grande | 12,783 | 71/1 | −0,023 (70) | 13,145 | 71/1 | −0,029 (70) |
| Prueba | Original | 12,409 | — | — | 12,824 | — | — |
| Prueba | T4 anterior | 12,297 | 25/47 | −1,527 (42) | 12,651 | 24/48 | −1,599 (42) |
| Prueba | Balanced | 13,183 | 72/0 | +0,008 (61) | 13,522 | 72/0 | +0,006 (61) |
| Prueba | Fast | 13,015 | 67/5 | −1,814 (4) | 13,380 | 67/5 | −1,710 (4) |
| Prueba | Grande | 13,305 | 72/0 | +0,072 (61) | 13,632 | 72/0 | +0,066 (61) |

### Pausas y controles

Las pausas de las mezclas se pueden medir en 41 casos de validación y 44 de prueba. Un valor más negativo en dBFS indica menos residual. En las dos últimas columnas se usan los seis casos de ruido sin voz y los seis de voz sin ruido, respectivamente. Con silencio digital los cinco modelos dieron cero a la salida.

| Suite | Modelo | Pausas media dBFS | Mediana | G/P | Peor Δ dB | Solo ruido dBFS | Voz limpia SI-SDR / SNR dB |
|---|---|---:|---:|---:|---:|---:|---:|
| Validación | Original | −72,008 | −72,077 | — | — | −64,083 | 19,401 / 19,436 |
| Validación | T4 anterior | −72,788 | −72,109 | 27/14 | +16,792 (0) | −58,020 | 19,579 / 19,610 |
| Validación | Balanced | −76,775 | −76,968 | 36/5 | +6,013 (46) | −62,042 | 19,723 / 19,749 |
| Validación | Fast | −78,280 | −77,569 | 29/12 | +15,917 (46) | −61,533 | 19,709 / 19,736 |
| Validación | Grande | −77,211 | −75,809 | 31/10 | +10,088 (46) | −61,721 | 19,706 / 19,733 |
| Prueba | Original | −69,495 | −66,561 | — | — | −58,214 | 20,345 / 20,368 |
| Prueba | T4 anterior | −73,908 | −75,279 | 32/12 | +20,192 (57) | −63,409 | 20,579 / 20,596 |
| Prueba | Balanced | −74,421 | −73,787 | 39/5 | +19,107 (60) | −62,963 | 20,641 / 20,656 |
| Prueba | Fast | −72,732 | −75,348 | 31/13 | +12,049 (57) | −59,320 | 20,672 / 20,686 |
| Prueba | Grande | −77,067 | −76,615 | 40/4 | +8,333 (17) | −61,242 | 20,646 / 20,661 |

**Dónde falla fast.** El caso 4 de prueba combina −5 dB, pausas, nivel 1200 y solo fondo. La SI-SDR bajó de 4,040 a 2,227 dB, la SNR de 5,484 a 3,774 dB y el residual subió de −45,91 a −36,57 dBFS. Las otras cuatro caídas de SI-SDR no superaron 0,356 dB. En condiciones muy ruidosas elegiría balanced. Su peor pausa en prueba, caso 60, pasó de −94,61 a −75,50 dBFS. El caso 46 de validación muestra una regresión de fast de −70,32 a −54,40 dBFS.

**Ruido aislado.** En validación los presets dejaron más residual medio que el original y en prueba dejaron menos. En el caso 82 de validación el original dio −72,29 dBFS y balanced −49,44 dBFS. Seis clips por partición y tres bloques distintos de primer plano son insuficientes para garantizar supresión de ruido sin voz. No hubo escuchas ciegas.

### Cambio medio de SI-SDR por SNR de entrada

Cada celda está en dB frente al original sobre 12 mezclas. Los JSONL también agrupan por primer plano, pausas y nivel. Fast y balanced mejoran la media en cada uno de esos estratos por separado en ambas suites.

| Suite | Modelo | −5 | 0 | 5 | 10 | 15 | 20 |
|---|---|---:|---:|---:|---:|---:|---:|
| Validación | T4 anterior | +0,253 | −0,046 | −0,141 | −0,386 | −0,334 | −0,467 |
| Validación | Balanced | +1,025 | +0,924 | +0,600 | +0,482 | +0,418 | +0,314 |
| Validación | Fast | +1,023 | +0,872 | +0,523 | +0,434 | +0,407 | +0,331 |
| Validación | Grande | +1,189 | +1,115 | +0,742 | +0,564 | +0,592 | +0,429 |
| Prueba | T4 anterior | +0,503 | +0,329 | −0,070 | −0,327 | −0,619 | −0,489 |
| Prueba | Balanced | +1,053 | +1,380 | +0,827 | +0,672 | +0,429 | +0,282 |
| Prueba | Fast | +0,416 | +1,169 | +0,642 | +0,662 | +0,366 | +0,383 |
| Prueba | Grande | +1,330 | +1,472 | +0,936 | +0,801 | +0,467 | +0,372 |

### Pérdidas y diferencia absoluta Rust/PyTorch

| Suite | Modelo | Pérdida Rust | ECM VAD Rust | Diferencia media | Máxima |
|---|---|---:|---:|---:|---:|
| Validación | Original | 0,120592 | 0,085074 | 0,000000604 | 0,00006908 |
| Validación | T4 anterior | 0,068813 | 0,051639 | 0,000000432 | 0,00002682 |
| Validación | Balanced | 0,090555 | 0,065578 | 0,000000463 | 0,00007236 |
| Validación | Fast | 0,113019 | 0,062751 | 0,000000412 | 0,00002915 |
| Validación | Grande | 0,095017 | 0,059152 | 0,000000480 | 0,00015604 |
| Prueba | Original | 0,178482 | 0,098298 | 0,000000757 | 0,00017223 |
| Prueba | T4 anterior | 0,084768 | 0,046243 | 0,000000422 | 0,00012434 |
| Prueba | Balanced | 0,114472 | 0,069433 | 0,000000478 | 0,00005156 |
| Prueba | Fast | 0,166489 | 0,066055 | 0,000000449 | 0,00002921 |
| Prueba | Grande | 0,101666 | 0,058349 | 0,000000482 | 0,00018334 |

## Qué se entrenó

El original sigue siendo el predeterminado. `--preset fast` usa [variant-small.rnn](training/variant-small.rnn), `--preset balanced` usa [candidate-balanced.rnn](training/candidate-balanced.rnn) y `--preset best` usa [variant-large.rnn](training/variant-large.rnn). La CLI rechaza combinar `--preset` y `--model`. Solo la CLI integra los tres archivos de presets. El binario local release pasó de 2 446 232 a 2 746 400 bytes (+300 168). La API de la biblioteca y el DSP no cambian.

[model.py](training/model.py) valida tipos, activaciones, dimensiones de 1 a 4096 (incluidas las concatenaciones), conexiones internas y consumo exacto del archivo. `Model.fresh((d, v, n, s))` crea pesos nuevos. `Model(path)` conserva las activaciones y calcula los tres tamaños de estado. `export(path)` escribe v2 y `export(path, legacy=True)` permite reconstruir v1 cuando todas las dimensiones caben en 127. En [train.py](training/train.py) se elige entre `--initial archivo.rnn` y `--widths D V N S`. El checkpoint incluye la arquitectura y [export.py](training/export.py) admite también checkpoints históricos sin descriptores.

Una trama activa dura 10 ms. Las cuatro anchuras corresponden a la densa de entrada y las GRU de voz, ruido y supresión. Las cabezas sigmoides de ganancias y VAD producen 22 y 1 salidas. La primera densa usa tanh y los candidatos de las GRU usan ReLU. Las entradas de las cuatro primeras capas de estos cinco modelos son 42, 24, 90 y 114.

| Modelo | Anchuras | Formato | Bytes | Δ tamaño | MAC/trama | Δ MAC |
|---|---|---|---:|---:|---:|---:|
| Original | 24/24/48/96 | v1 | 87 521 | — | 86 952 | — |
| T4 anterior | 24/24/48/96 | v2 | 87 571 | +0,06 % | 86 952 | 0 % |
| Balanced | 24/24/48/96 | v2 | 87 571 | +0,06 % | 86 952 | 0 % |
| Fast | 24/24/48/48 | v2 | 49 219 | −43,76 % | 48 744 | −43,94 % |
| Grande | 24/24/48/160 | v2 | 160 211 | +83,05 % | 159 400 | +83,32 % |

Conté un MAC por coeficiente de matriz, `i·n` por densa y `3n(i+n)` por GRU de entrada i y ancho n. Se excluyen sesgos, activaciones, operaciones escalares de puertas, DSP y tramas omitidas por silencio. En v2 hay 68 bytes de cabeceras. Los pesos i8 se amplían a f32 al cargar con las opciones habituales.

## Entrenamiento y descarte

Partí de la rama del merge `94d5d9e`. Verifiqué los [hashes de entrada](training/results/inputs.sha256) y las filas de train y val de [la caché](training/results/cache.sha256). Las 1024 secuencias de entrenamiento duran 20 s cada una. Usé la Tesla T4, PyTorch 2.9.1+cu128, Adam fusionado FP32, semilla 1729, lotes de 64 secuencias sin reemplazo dentro del lote y 40 pasos por lote. Trunqué el gradiente cada 50 tramas, conservé los estados entre fragmentos y limité la norma del gradiente a 1. Cuantización simulada i8 con escala 1/256, gradiente directo y saturación tras cada paso.

[variants.py](training/variants.py) inicia ambas redes desde balanced. Para reducir, ordené las unidades por el producto de la norma de su activación en las primeras 32 secuencias de entrenamiento y la norma de sus pesos hacia las ganancias. Conservé 48 y proyecté las activaciones originales sobre estas por mínimos cuadrados regularizados (0,01 en la diagonal). Apliqué la proyección a las filas recurrentes y a la cabeza de ganancias. Es una aproximación porque las puertas de reinicio también cambian. Para ampliar, añadí 64 unidades con entradas aleatorias y conexiones salientes inicialmente nulas. El paso cero grande igualó al profesor en las 12 mezclas de validación iniciales.

Afiné todas las capas con el objetivo espectral del PR #3. Se normaliza el error cuadrático por el del original en cada secuencia, con decaimiento 0,6 en las ganancias y peso triple en las pausas digitales. Se suman 0,35 veces la pérdida de características y 0,20 veces el ECM del VAD enmascarado. Este objetivo aproxima la interpolación espectral y omite el filtro de tono y el solapamiento de síntesis. El VAD de referencia es una etiqueta blanda de energía. La evaluación de audio usa toda la CLI.

* [Pequeña](training/results/variants/small-train.jsonl). Tasa 0,00015 hasta 3840 pasos. [Sin afinar](training/results/variants/small-sweep.jsonl) perdía 0,313 dB de SI-SDR frente al original en 12 mezclas. Comparé 1280, 2560 y 3840 pasos en la suite amplia.
* [Grande](training/results/variants/large-train.jsonl). Tasa 0,00008 hasta 2560 pasos. [Barrido inicial](training/results/variants/large-sweep.jsonl) y [validación amplia](training/results/variants/selection.jsonl) a 640, 1280, 1920 y 2560 pasos.
* [Calibración](training/results/variants/calibration.jsonl). Multipliqué solo los pesos y sesgos de la cabeza de ganancias ya cuantizada por 1,15 o 1,30 y volví a cuantizar. [Resultados por configuración](training/results/variants/scaled-val.jsonl). Para fast elegí 1280 × 1,30. Frente a 3840 × 1,15 sacrifica 0,065 dB de SI-SDR media, reduce la peor caída frente al original de 0,520 a 0,304 dB y deja 3,17 dB menos de ruido medio sin voz. Frente a 1280 × 1,15 gana más mezclas (67 frente a 65) y más pausas (29 frente a 26), aunque pierde 0,021 dB de SI-SDR media. Para la grande elegí 2560 × 1,15 por la mayor fidelidad media en las mezclas. El factor 1,30 gana más pausas, pero pierde en SI-SDR y SNR medias y empeora el peor cambio frente a balanced.
* [Prueba de construcción desde cero](training/results/variants/scratch-check.jsonl). Una red 9/7/11/16 completó 40 actualizaciones CUDA y la reexportación del checkpoint coincidió byte a byte. Su pérdida de validación fue 1,391. Solo comprueba el flujo de entrenamiento.

## Separación y métricas

[prepare.py](training/prepare.py) permuta los bloques completos de 20 s de cada fuente y reserva dos conjuntos disjuntos de un décimo para validación y prueba. [suite.py](training/suite.py) escoge bloques exclusivamente de la partición indicada con semillas por índice y partición. Los 85 casos por suite son recombinaciones, no 85 grabaciones independientes. Cada partición reservada dispone de 27 bloques de voz, 13 de fondo y solo 3 de primer plano. La prueba reutiliza la partición histórica del proyecto. La separación es por bloques, sin garantía de locutores o entornos inéditos.

* 72 mezclas en el producto de seis SNR (−5, 0, 5, 10, 15 y 20 dB), primer plano ausente o con el mismo RMS nominal que el fondo, con o sin dos pausas digitales de 0,4 a 2 s y tres escalas nominales (120, 1200 y 5000 unidades PCM). La escala común limita el pico a 31 000. Sin pausas añadidas se conserva la continuidad de la fuente, incluidos sus silencios naturales.
* Seis voces limpias, seis ruidos sin voz y silencio digital. Mono i16 a 48 kHz. El audio generado y las características se guardan temporalmente fuera del repositorio. Los registros incluyen identificadores, nivel real y SHA-256 de cada par limpio/mezcla.
* SI-SDR centrada con proyección, SNR directa y energía residual en ventanas completas de 100 ms con referencia digitalmente nula. Las fórmulas coinciden con [evaluate.py](training/evaluate.py) donde están definidas. Para ruido o silencio se omiten ambas razones de voz y sin ventanas de pausa se omite el residual. Las medias de audio son por clip en dB. El suelo de potencia de 10⁻¹² unidades PCM² equivale a −210,309 dBFS. Un cero exacto puede dominar la media, como en el caso 24 de fast en validación. Por eso se muestra la mediana.
* Pérdida y ECM VAD de Rust sobre los 85 casos con las máscaras de entrenamiento, usando [training_features](examples/training_features.rs). Para cada modelo, 170 000 tramas × 23 salidas comparadas con PyTorch en CPU, tolerancia absoluta 0,001 y relativa cero. Roundtrip exacto en Python de los cinco archivos en su formato de origen y en Rust para los cuatro v2. El serializador Rust convierte el original a v2.

## Coste medido

[Diez rondas intercaladas](training/results/variants/cost.json) con orden rotativo tras un calentamiento por modelo, Xeon Platinum 8259CL, CPU lógica 0, Rust 1.100.0, release predeterminado. Cada proceso trató los primeros seis clips de validación original concatenados (120 s, 12 000 tramas). El tiempo de pared incluye el arranque, carga, DSP, E/S y GNU time. Medí el original sin argumentos adicionales y los demás con `--model`. RSS es el pico de cada proceso según `%M`. Los porcentajes comparan medianas.

| Modelo | Media s | Mediana s | Rango s | Δ tiempo | RSS mediana KiB | Δ RSS | RSS máx. KiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original | 0,53262 | 0,53157 | 0,53024–0,54364 | — | 4352 | — | 4480 |
| T4 anterior | 0,52572 | 0,52448 | 0,52068–0,53719 | −1,33 % | 4352 | 0 % | 4352 |
| Balanced | 0,53293 | 0,53241 | 0,52880–0,54014 | +0,16 % | 4288 | −1,47 % | 4352 |
| Fast | 0,45271 | 0,45241 | 0,44734–0,45762 | −14,89 % | 4096 | −5,88 % | 4352 |
| Grande | 0,69000 | 0,68704 | 0,67852–0,71221 | +29,25 % | 4608 | +5,88 % | 4736 |

La mediana de cambios emparejados de tiempo fue −14,89 % para fast, −0,02 % para balanced y +29,04 % para la grande. La RSS incluye el resto de la CLI y varía por páginas. El coste relativo puede cambiar con CPU, SIMD y opciones de compilación.

## Viabilidad de GPU y Vulkan para inferencia

Al dividir las medianas anteriores por 12 000, la CLI completa tarda unos 37,7 µs por trama con fast, 44,3 µs con el original y 57,3 µs con la grande. Son promedios de proceso por trama, no latencias de cola ni tiempos aislados de la red. El margen que podría recuperar una GPU acelerando solo la red es inferior a esas cifras.

En streaming mono, cada GRU depende de su estado anterior. La candidata depende de la puerta de reinicio y voz alimenta a ruido y a supresión. La última GRU original usa matrices 114×288 y 96×288, con una sola fila de audio por instante. Hay poco trabajo paralelo para amortizar varios envíos. Con pesos y estados residentes y DSP en CPU aún hay que enviar 42 f32 (168 bytes) y devolver 23 (92 bytes) por trama, además de sincronizar. La [guía de Vulkan](https://docs.vulkan.org/guide/latest/profiling.html) señala el coste fijo de los envíos pequeños y la [guía CUDA](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) recomienda agrupar transferencias. Para un micrófono mantendría la CPU.

En procesamiento offline o con muchos flujos independientes se pueden apilar canales o archivos en matrices, conservar estados separados, reutilizar buffers y agrupar varios pasos secuenciales por envío. Acumular tramas de un único flujo en vivo añade espera y conserva la dependencia temporal. El [prototipo Vulkan/wgpu](GPU-PROTOTIPO-RESULTADOS.md) confirmó ese análisis en la Tesla T4: la etapa RNN fue exacta frente a Rust, pero en streaming mono tardó **10,63×** más que CPU (139,7 frente a 13,1 µs/trama). Solo superó a ocho hilos con lotes grandes: **1,65×** con 32 flujos y **2,58×** con 128 flujos para el modelo base. Como esa medición empieza con características ya extraídas y termina antes del resto del DSP, no justifica integrar GPU en la ruta normal; queda como referencia experimental para procesamiento offline masivo.

## Reproducción y artefactos

El [manifiesto congelado](training/results/variants/frozen.json) del commit `58cd83d` fija los cinco SHA-256, el código de la suite, el registro de validación, los pasos y la asignación de presets antes de prueba. Esa asignación inicial dejó `best` sin preset por la mejora modesta; la exposición posterior de `best` es una decisión de producto para permitir la elección explícita del usuario y no cambió pesos, selección ni evaluación. El orden de las filas de un JSONL de suite es cabecera con hashes y casos, seguida de una fila por modelo con puntuaciones, comparaciones frente al original y, a partir de balanced, también frente a balanced. Los barridos iniciales son exploratorios. Durante el último barrido de calibración se recompiló la CLI con los presets. La comparación definitiva repitió la **validación** con un solo ejecutable y los cinco finalistas, con puntuaciones y paridad idénticas a las observadas antes.

| Archivo | SHA-256 |
|---|---|
| src/weights.rnn | `e6de5fbfadf7ec91d1b24d6a6ccfd0290cb4d8bf555c5eab3ce41506f67a58b1` |
| training/candidate.rnn | `55850580ca75d049002fac1c10c0891aaced7b5b4f9ff7ae0581992e8b90b6ba` |
| training/candidate-balanced.rnn | `ff49085b56eb4033523bfd6940df38c244d1871170821a526a583e5544cfa640` |
| training/variant-small.rnn | `567ef0849fc5ceb7e79437599fd7ad13f9f9be70ceee658c0a5294a78fdfa37b` |
| training/variant-large.rnn | `40a0bb76ccff3187ac65b0245070ff301e8c247725e0d9e76d1072b3974cb92f` |

**Reproducibilidad de CUDA.** Antes de prueba repetí ambos entrenamientos hasta los pasos congelados. Con la misma semilla, [la pequeña](training/results/variants/repeat48.jsonl) pasó de 0,109892 a 0,110000 de pérdida en las 12 secuencias de validación y [la grande](training/results/variants/repeat160.jsonl) de 0,103203 a 0,103028. [Los hashes de repetición](training/results/variants/repeat.jsonl) difieren, con 841 y 10 651 bytes distintos respectivamente tras calibrar. No se usaron las repeticiones para cambiar pesos ni decisiones. Guardé las [entradas exactas de calibración](training/results/variants/precalibration) y un test que reconstruye los archivos finales sin corpus ni GPU. No atribuyo la divergencia a una operación concreta.

Pasaron el formato, 69 tests Rust y 13 tests Python. El test Rust ignorado por defecto, `predict_cache`, se ejecutó explícitamente en release para cada comparación de paridad. Los tests de CLI usan audio sintético para verificar la equivalencia con archivos explícitos, el comportamiento predeterminado y los errores de argumentos.

Comandos desde la raíz con el entorno de Python 3.10.12, NumPy 2.2.6, SciPy 1.15.3 y PyTorch 2.9.1+cu128. El ejemplo de uso final requiere un WAV local.

```bash
source /home/ubuntu/nnnoiseless-train-venv/bin/activate
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
cargo fmt --all -- --check
cargo test --locked --all-targets
python -m unittest discover -v -s training
cargo build --release --locked --bin nnnoiseless --example training_features
target/release/nnnoiseless --preset fast entrada.wav salida.wav
```

Para repetir la evaluación con las fuentes locales indicadas en [ENTRENAMIENTO.md](ENTRENAMIENTO.md), usar un directorio nuevo. El último comando es solo para una reproducción final independiente, una vez cerrada la selección. Para consultar las cifras existentes basta leer los JSONL. La herramienta comprueba los modelos contra el manifiesto y abre la salida en modo exclusivo.

```bash
sha256sum -c training/results/inputs.sha256
out=$(mktemp -d)
models=(training/candidate-balanced.rnn training/candidate.rnn training/variant-small.rnn training/variant-large.rnn)
python training/suite.py val "$out/validation.jsonl" "${models[@]}"
python training/variant_cost.py "$out/cost.json" "${models[@]}"
python training/suite.py test "$out/test.jsonl"
```

Para repetir **solo el entrenamiento y la selección** con la caché local y nombres inéditos, usar los comandos siguientes. Si se parte de una copia sin caché, generar primero las características con `python training/prepare.py --train 1024`, los espectros con `python training/spectral.py` y la referencia con `python training/balance.py reference`. Evitar regenerarlos sobre datos existentes. Los SHA-256 de balance-train.npy y balance-reference.npy usados aquí son `95160246cbc42cfbfadcd2d36b189e221b581b5da8280fd21f27f1dd45062f1c` y `96f10777353a3fa4de1581cb58f15a7178b818d8f156ae4f7690310fe9aafb9d`.

```bash
out=$(mktemp -d)
python -c 'import torch; print(torch.cuda.is_available(), torch.cuda.get_device_name())'
python training/variants.py repro48 48 --groups 96
python training/variants.py repro160 160 --groups 64 --lr 0.00008
dir=training/checkpoints/variants
python training/waveform.py "$out/sweep.jsonl" training/candidate-balanced.rnn "$dir"/{repro48,repro160}/step-*.rnn
python training/suite.py val "$out/selection.jsonl" training/candidate-balanced.rnn training/candidate.rnn \
  "$dir"/repro48/step-{3840,2560,1280}.rnn "$dir"/repro160/step-{2560,1920,1280,640}.rnn
python training/calibrate.py "$out/scale" "$out/calibration.jsonl" \
  "$dir"/repro48/step-{3840,2560,1280}.rnn "$dir"/repro160/step-{1920,2560}.rnn --scales 1.15 1.3
python training/suite.py val "$out/scaled-val.jsonl" training/candidate-balanced.rnn "$out"/scale/*.rnn
python training/train.py variants/repro-scratch --groups 1 --batch 8 --widths 9 7 11 16
python training/export.py "$dir/repro-scratch" "$out/scratch.rnn"
cmp "$dir/repro-scratch/best.rnn" "$out/scratch.rnn"
```
