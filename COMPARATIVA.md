# Comparativa de CPU y paridad de audio

**En el Xeon Platinum 8559C, el tiempo por trama mono bajó un 20,0 % en el banco original y un 17,9 % en Criterion.** La CLI procesó 60 s de audio en 218,613 ms frente a 254,748 ms de mediana. Las 2 880 000 muestras PCM de salida coincidieron bit a bit. Se mantuvieron la API pública y los pesos. La [evaluación del entrenamiento](ENTRENAMIENTO.md) explica qué falta para medir una mejora de calidad.

## Banco original y CLI

| Caso | ns/trama antes → después | Tramas/s antes → después | RTF antes → después | Menos tiempo |
|---|---:|---:|---:|---:|
| Mono predeterminado | 32 020 → 25 630 | 31 230 → 39 017 | 0,003202 → 0,002563 | 20,0 % |
| Tono cada 2 tramas | 27 990 → 22 650 | 35 727 → 44 150 | 0,002799 → 0,002265 | 19,1 % |
| Tono cada 3 tramas | 25 840 → 21 170 | 38 700 → 47 237 | 0,002584 → 0,002117 | 18,1 % |
| Sin filtro de tono | 31 640 → 23 930 | 31 606 → 41 789 | 0,003164 → 0,002393 | 24,4 % |
| Anticipación de 2 tramas | 32 190 → 24 430 | 31 066 → 40 933 | 0,003219 → 0,002443 | 24,1 % |
| Atenuación máxima de 12 dB | 31 710 → 24 620 | 31 536 → 40 617 | 0,003171 → 0,002462 | 22,4 % |
| Estéreo independiente | 63 820 → 49 800 | 15 669 → 20 080 | 0,006382 → 0,004980 | 22,0 % |
| Estéreo enlazado por máximo | 63 800 → 50 290 | 15 674 → 19 885 | 0,006380 → 0,005029 | 21,2 % |
| 16 → 48 kHz | 93 270 → 69 420 | 10 722 → 14 405 | 0,009327 → 0,006942 | 25,6 % |
| 44,1 → 48 kHz | 94 270 → 67 930 | 10 608 → 14 721 | 0,009427 → 0,006793 | 27,9 % |
| CLI, mediana de 9 ejecuciones | 42 458 → 36 436 | 23 553 → 27 446 | 0,004246 → 0,003644 | 14,2 % |

## Contraste con Criterion

| Caso | ns/trama antes → después | Tramas/s antes → después | RTF antes → después | Menos tiempo |
|---|---:|---:|---:|---:|
| Procesamiento mono | 30 668 → 25 175 | 32 607 → 39 722 | 0,003067 → 0,002518 | 17,9 % |
| Características | 14 418 → 10 945 | 69 358 → 91 366 | 0,001442 → 0,001094 | 24,1 % |
| 16 → 48 kHz | 92 267 → 67 606 | 10 838 → 14 792 | 0,009227 → 0,006761 | 26,7 % |
| 44,1 → 48 kHz | 93 993 → 68 615 | 10 639 → 14 574 | 0,009399 → 0,006862 | 27,0 % |
| CLI, estimación de Criterion | 44 653 → 37 872 | 22 395 → 26 405 | 0,004465 → 0,003787 | 15,2 % |

| Serie | IC 95 % antes | IC 95 % después | Unidad |
|---|---:|---:|---|
| Procesamiento mono | 30 253–31 148 | 24 523–26 045 | ns/trama |
| Características | 14 269–14 626 | 10 798–11 169 | ns/trama |
| 16 → 48 kHz | 91 928–92 609 | 66 676–69 474 | ns/trama |
| 44,1 → 48 kHz | 92 149–96 716 | 67 806–69 620 | ns/trama |
| CLI | 261,54–275,06 | 220,60–235,11 | ms/archivo |

Criterion detectó mejora en las cinco series (p < 0,05). Para `process_frame`, el intervalo del 95 % de la reducción relativa fue del 16,59 al 21,37 %. Hubo 8 valores atípicos entre 50 muestras finales. Se conservaron las muestras y se informa la ejecución final aunque otras revisiones intermedias dieron cifras menores. Los resultados corresponden a esta máquina Windows x86-64 con AVX2 y FMA. No se midieron otras arquitecturas.

## Comprobación de resultados

| Comprobación | Antes | Después |
|---|---|---|
| `cargo test --all-targets` | 61 correctas, 0 fallos | 64 correctas, 0 fallos |
| Unitarias / calidad / regresión | 48 / 9 / 4 | 51 / 9 / 4 |
| SHA-256 del PCM mono de 16 bits | `ddeafbe63a79a2718239defb8cd289cdf4b1896625410c602766c228709cb6c1` | Idéntico |
| SHA-256 de `src/weights.rnn` | `e6de5fbfadf7ec91d1b24d6a6ccfd0290cb4d8bf555c5eab3ce41506f67a58b1` | Idéntico |

El SHA-256 del WAV de entrada fue `fc82202a5de2c939afd2389ebae5f9b97124c97683f0ca5d8a935984befc82e6` en ambas mediciones. También coincidió el WAV completo de salida, incluida la cabecera. Las nueve duraciones finales en ms fueron 246,227 · 221,289 · 215,303 · 232,449 · 218,240 · 230,923 · 215,337 · 215,400 · 218,613. Las originales se conservan en [BASELINE.md](BASELINE.md).

Se compararon además 14 WAV completos con 5011 muestras de entrada por canal y una última trama incompleta. Se probaron 1, 2, 8 y 9 canales a 48 kHz, mono a 16 y 96 kHz y estéreo a 44,1 kHz. Cada caso se procesó con los valores predeterminados y con `--lookahead 2 --pitch-interval 3 --link-channels mean`. Los 14 pares coincidieron byte a byte. Esta evidencia cubre PCM cuantizado en los casos medidos. No garantiza identidad de todos los valores intermedios en coma flotante, de otras entradas ni de otras CPU.

Las tres pruebas nuevas comprueban el orden de reducción de los retardos, la multiplicación matriz-vector con bloques incompletos y la concordancia de los remuestreadores especializados con el general. También pasaron las 64 pruebas de biblioteca e integración por separado con `reference` y con `low-memory`, además de seis pruebas de documentación con un ejemplo marcado para omitir.

Pasaron `cargo fmt --check` y `cargo clippy -- -D warnings`. Con `--all-targets` Clippy aún sugiere sustituir `chunks_exact` en pruebas y en el banco original. En Windows, Cargo avisa de la coincidencia preexistente de nombres de los ficheros PDB de la biblioteca y el ejecutable. El código usa `as_chunks`, disponible desde [Rust 1.88](https://blog.rust-lang.org/2025/06/26/Rust-1.88.0/). Se probó con Rust 1.100.1.

## Cómo se midió

Se mantuvieron equipo, perfil, características predeterminadas, pesos y señales de entrada. Se ejecutó cada banco de rendimiento por separado, con los binarios ya compilados. Véanse la [referencia, los comandos y las salidas originales](BASELINE.md). La referencia de la biblioteca es `2a1ea16` y la revisión optimizada es `93892a3`. Los commits posteriores aportan documentación e instrumentos de comprobación.

- Una trama dura 10 ms y contiene 480 muestras por canal a 48 kHz. El rendimiento es 10⁹ dividido por los ns/trama. El RTF es el tiempo transcurrido dividido por la duración del audio, equivalente a ns/trama dividido por 10⁷. Un RTF menor es mejor. El múltiplo de tiempo real es su inverso. Ninguna de estas cifras cambia la latencia algorítmica.
- `cargo bench` mide 20 s de señal sintética, con inicialización del estado y el mínimo de tres tiempos. En estéreo una trama abarca ambos canales. Las filas de remuestreo indican el coste por 10 ms de audio de salida y excluyen la reducción de ruido.
- El banco original no usa Criterion. Añadí un paquete separado con Criterion 0.5.1, sin cambiar `Cargo.toml` ni `Cargo.lock` de la biblioteca. Ambos bancos fijan RustFFT 6.4.1. El original fija realfft 3.5.0 y el independiente 3.5.1, constantes entre versiones dentro de cada serie. Comparo cada banco únicamente con su propia referencia.
- Criterion recorre el WAV de la CLI en memoria con estado persistente. Procesa una trama por iteración. Los intervalos de confianza del 95 % y el análisis de cambio proceden de Criterion. La variación de las estimaciones puntuales redondeadas puede diferir del análisis estadístico de cambio sobre las muestras.
- En la CLI se mide el proceso completo, incluida la E/S. El valor por trama se obtiene dividiendo la mediana entre las 6000 tramas de entrada. El ensayo independiente de CLI en Criterion usa 15 muestras de tiempo de proceso. Las dos pruebas adicionales de remuestreo usan 30 muestras de bloques de 10 ms, con estado persistente. Para estas pruebas adicionales se guardó la referencia antes de tocar el remuestreador y se usó el ejecutable original conservado para la CLI.

## Evolución de las optimizaciones

Cada fila incorpora las anteriores. Son estimaciones centrales de Criterion en ns/trama. Los tiempos de características incluyen filtro de entrada, tono y FFT de análisis. La columna de procesamiento incluye también la red y la síntesis. La dispersión de la máquina afecta a ambas columnas.

| Revisión medida | Procesamiento | Características |
|---|---:|---:|
| Original | 30 668 | 14 418 |
| GRU y producto matriz-vector | 27 605 | 14 138 |
| Correlación y búsqueda de tono | 24 418 | 10 986 |
| DCT y suma con solapamiento | 24 019 | 10 770 |
| Primera integración con CLI y remuestreo | 24 464 | 11 135 |
| Bloques de tamaño fijo, revisión final | 25 175 | 10 945 |

- La GRU recorre juntas las tres proyecciones de entrada y agrupa dos proyecciones recurrentes. El candidato espera al reinicio. El núcleo de matrices en coma flotante acumula cuatro filas por pasada conservando el orden de las sumas. La memoria temporal de las puertas pasa de tres vectores a uno.
- La correlación calcula hasta 48 retardos independientes en paralelo mediante los núcleos con selección de SIMD en tiempo de ejecución. Los retardos finales conservan su reducción anterior. La búsqueda comparte una sola señal submuestreada y evalúa la unión de los dos vecindarios candidatos.
- La DCT de correlación calcula solo los seis coeficientes utilizados. En silencio se evitan logaritmos y DCT después de actualizar las magnitudes públicas. Se conservan los planes y la memoria de trabajo de FFT. La ventana de síntesis y la suma con solapamiento comparten una pasada.
- El motor ya reutilizaba memoria entre tramas. La CLI ahora pasa mono directamente y reutiliza las vistas de salida multicanal. Hasta ocho canales, las vistas de entrada caben en la pila. Para más canales queda una reserva dinámica por trama. El remuestreador especializa los bucles mono y estéreo y mantiene la ruta general para el resto.
- Se descartaron dos ensayos por falta de mejora clara respecto a 24 019 ns/trama. La conversión directa del índice de activación dio 24 573 ns y recorrer el filtro FIR en sentido inverso dio 24 406 ns. No se cambió la frecuencia de búsqueda de tono ni se desactivó ningún filtro.

## Reproducción adicional

Para repetir las mediciones con el mismo instrumental en ambas revisiones, conservar los archivos de `benches/criterion` y `benches/cli.py` de esta rama al medir la fuente original. Ejecutar desde la raíz. Usar el mismo directorio de resultados de Criterion en ambas pasadas. El primer bloque guarda la referencia y presupone el código de producto original.

```powershell
cargo build --release
Copy-Item target/release/nnnoiseless.exe target/before.exe
python benches/cli.py target/release/nnnoiseless.exe
$env:NNNOISELESS_EXE = (Resolve-Path target/before.exe).Path
cargo bench --manifest-path benches/criterion/Cargo.toml --target-dir target/measure --bench frames -- --save-baseline original
cargo bench --manifest-path benches/criterion/Cargo.toml --target-dir target/measure --bench io -- --save-baseline original
```

Repetir con la fuente optimizada y los mismos archivos de entrada.

```powershell
cargo test --all-targets
cargo bench
cargo build --release
python benches/cli.py target/release/nnnoiseless.exe
$env:NNNOISELESS_EXE = (Resolve-Path target/release/nnnoiseless.exe).Path
cargo bench --manifest-path benches/criterion/Cargo.toml --target-dir target/measure --bench frames -- --baseline original
cargo bench --manifest-path benches/criterion/Cargo.toml --target-dir target/measure --bench io -- --baseline original
python benches/cli.py target/before.exe target/release/nnnoiseless.exe
```
