# Mejora del candidato RNNoise v2

**Veredicto técnico para el PR #3 — sí, como candidato opcional.** Gana en SI-SDR y SNR en los 12 clips de prueba, mejora las medianas y reduce el ruido medio en pausas en 4,796 dB. Cumple el presupuesto del 1 %. Hay dos excepciones en el ruido por pausa, justificadas abajo. Recomiendo que Devin valide esos dos casos antes de considerar cualquier cambio del modelo predeterminado.

El archivo [candidate-balanced.rnn](training/candidate-balanced.rnn) se usa con `--model training/candidate-balanced.rnn`. Conservé [el candidato anterior](training/candidate.rnn), los checkpoints, las predicciones y los PCM existentes. El árbol `src/`, la API, el DSP, las dependencias de inferencia y las licencias siguen intactos.

## Prueba reservada

Fijé el [SHA-256](training/results/balance/selected.sha256) de los pesos en el commit `97bc5a7` antes de evaluar la prueba. Hice una pasada de la CLI por modelo y clip, con el mismo ejecutable release y parámetros predeterminados. El único cambio de argumentos fue `--model`. La referencia Rust de características se ejecutó por separado para verificar pérdidas y paridad. Después de esas mediciones no ajusté ni seleccioné pesos.

| Métrica | Media base → nueva | Δ media | Mediana base → nueva | Δ mediana | Gana / empata / pierde | Peor cambio |
|---|---:|---:|---:|---:|---:|---:|
| SI-SDR, dB | 12,6173 → 13,6797 | +1,0624 | 13,5146 → 14,0965 | +0,5819 | 12 / 0 / 0 | +0,0903 (5) |
| SNR, dB | 12,9501 → 13,9234 | +0,9733 | 13,6956 → 14,2622 | +0,5666 | 12 / 0 / 0 | +0,0871 (5) |
| Pausas, dBFS | −61,1658 → −65,9621 | −4,7963 | −64,6425 → −65,3185 | −0,6760 | 10 / 0 / 2 | +4,6546 (8) |

Los [resultados completos](training/results/balance/test.json) incluyen los hashes del binario y ambos modelos. Cada clip dura 20 s, con 960 000 muestras mono i16 a 48 kHz. Se reutilizaron las [métricas originales](training/evaluate.py). La SI-SDR centra y proyecta sobre la referencia limpia, la SNR mide el error directo y las pausas usan ventanas completas de 100 ms con referencia digitalmente nula. Se promedian dB por clip. La diferencia de medianas se calcula sobre las dos distribuciones. En pausas un cambio negativo mejora el resultado.

| Clip | SNR entrada | SI-SDR en dB, base → nueva (Δ) | SNR en dB, base → nueva (Δ) | Pausas en dBFS, base → nueva (Δ) |
|---:|---:|---:|---:|---:|
| 0 | -5 | 3,2097 → 6,7467 (+3,5370) | 4,6174 → 7,5800 (+2,9626) | −42,6310 → −46,3022 (−3,6711) |
| 1 | 0 | 7,1283 → 8,1754 (+1,0472) | 7,8446 → 8,7033 (+0,8587) | −39,2320 → −42,8182 (−3,5862) |
| 2 | 5 | 13,4607 → 14,3258 (+0,8652) | 13,6380 → 14,4833 (+0,8452) | −49,8567 → −61,4856 (−11,6288) |
| 3 | 10 | 13,5686 → 13,8672 (+0,2986) | 13,7532 → 14,0411 (+0,2879) | −66,7810 → −64,6267 (+2,1543) |
| 4 | 15 | 16,8844 → 17,4154 (+0,5310) | 16,9719 → 17,4934 (+0,5215) | −67,2436 → −85,1199 (−17,8764) |
| 5 | 20 | 18,0635 → 18,1538 (+0,0903) | 18,1206 → 18,2077 (+0,0871) | −65,5263 → −66,0102 (−0,4839) |
| 6 | -5 | 8,9416 → 10,2022 (+1,2606) | 9,4318 → 10,5927 (+1,1609) | −73,5025 → −84,0439 (−10,5414) |
| 7 | 0 | 9,9128 → 11,8503 (+1,9375) | 10,2814 → 12,1007 (+1,8192) | −61,8459 → −66,2565 (−4,4106) |
| 8 | 5 | 12,8844 → 13,6398 (+0,7553) | 13,0813 → 13,8226 (+0,7413) | −63,7586 → −59,1040 (+4,6546) |
| 9 | 10 | 13,7366 → 15,6819 (+1,9453) | 13,8698 → 15,7906 (+1,9208) | −51,7896 → −55,0195 (−3,2299) |
| 10 | 15 | 16,7247 → 16,8948 (+0,1701) | 16,8121 → 16,9826 (+0,1705) | −77,0465 → −80,9964 (−3,9499) |
| 11 | 20 | 16,8922 → 17,2033 (+0,3112) | 16,9790 → 17,2831 (+0,3041) | −74,7757 → −79,7618 (−4,9861) |

### Las dos excepciones en pausas

El límite de 0,10 dB se cumple en todos los clips para las dos métricas de fidelidad. Si se aplica también al ruido aislado de cada pausa, hay dos excepciones. El [desglose de energía](training/results/balance/pause-cost.json) permite valorar su coste sin volver a procesar la prueba.

* En el clip 3 suben 2,1543 dB las pausas de 3,1 s en conjunto. Quedan a −64,63 dBFS. El exceso equivale al 0,055 % del error cuadrático total del incorporado. El error total cae un 6,41 %.
* En el clip 8 suben 4,6546 dB las pausas de 2,7 s en conjunto. Quedan a −59,10 dBFS. El exceso equivale al 0,210 % del error cuadrático total del incorporado. El error total cae un 15,69 %.

En ambos casos la energía adicional está incluida en la SNR y la SI-SDR también mejora. Considero justificado ese intercambio para la fidelidad del clip completo. El ruido durante una pausa puede percibirse aun cuando su contribución al error total sea pequeña. No se hicieron escuchas ciegas. Si el destino exige un techo estricto por pausa, descartaría el reemplazo para ese uso.

## Pérdida y paridad

| Medición Rust | Incorporado | Nuevo | Cambio |
|---|---:|---:|---:|
| Pérdida en validación | 0,143702 | 0,111481 | −22,42 % |
| ECM del VAD en validación | 0,093738 | 0,060354 | −35,61 % |
| Pérdida en prueba | 0,146709 | 0,104026 | −29,09 % |
| ECM del VAD en prueba | 0,100488 | 0,048469 | −51,77 % |

Comparé las 23 salidas por trama en 24 secuencias de 2000 tramas, con tolerancia absoluta 0,001 y relativa cero. El máximo absoluto en validación y prueba fue 4,02×10⁻⁵ y 4,47×10⁻⁵ para el [incorporado](training/results/balance/baseline.json), y 2,10×10⁻⁵ y 2,68×10⁻⁵ para el [nuevo](training/results/balance/candidate.json). El VAD de referencia es una etiqueta blanda de energía. El [test de integración](tests/training_model.rs) y la referencia Rust verifican la lectura con `RnnModel::from_bytes` y la reexportación exacta con `to_bytes` del candidato NNNM v2 de seis capas.

## Coste de la CLI

Los [24 pares cronometrados](training/results/balance/benchmark.json) procesaron cada uno los mismos 240 s de validación concatenada en un solo archivo, con un calentamiento por variante y orden alterno. Se fijó la CLI al procesador lógico 0. Durante la medición se repetía el entrenamiento en el procesador lógico 6. El tiempo de pared incluye arranque, lectura, escritura de PCM y el envoltorio GNU time. La RSS es el máximo de cada proceso de la CLI registrado con `%M`.

| Medición | Incorporado | Candidato | Cambio |
|---|---:|---:|---:|
| Tiempo medio | 1,097847 s | 1,100004 s | +0,197 % |
| Tiempo mediano | 1,095654 s | 1,100819 s | +0,471 % |
| RSS máxima media | 4272,0 KiB | 4234,7 KiB | −0,874 % |
| RSS máxima mediana | 4224 KiB | 4224 KiB | 0,000 % |
| Mayor RSS observada | 4352 KiB | 4352 KiB | 0,000 % |
| Archivo | 87 521 bytes | 87 571 bytes | +0,057 % |

La mediana de los cambios de tiempo emparejados es +0,296 %. El intervalo observado por par fue de −1,79 % a +2,90 %. El criterio del 1 % se evalúa sobre las mediciones agregadas y hay variabilidad entre ejecuciones. El archivo nuevo ocupa lo mismo que el candidato anterior.

## Entrenamiento y selección

La sesión tenía el entorno Python 3.10.12 con PyTorch 2.9.1+cu128, NumPy 2.2.6 y SciPy 1.15.3. No había dispositivo NVIDIA visible y `torch.cuda.is_available()` devolvió falso. Evalué los checkpoints de la T4 y entrené en CPU Xeon Platinum 8259CL, con un hilo de PyTorch por corrida. SciPy se usa únicamente para construir la aproximación espectral y comprobarla.

Conservé la partición original por bloques de 20 s. Verifiqué los [hashes de entrada](training/results/inputs.sha256) y de [caché](training/results/cache.sha256). Para volver a generar audio de entrenamiento y validación extraje la función de mezcla de `prepare.py` sin alterar sus operaciones ni semillas. Contrasté los manifiestos antes de usar esas mezclas. El ajuste parte de los pesos incorporados y utiliza solo las 1024 mezclas de entrenamiento.

### Qué cambió

1. La pérdida previa asignaba el mismo peso a los errores de ganancia por banda válida. En [spectral.py](training/spectral.py) aproximo el error cuadrático de audio con la suma por frecuencia de `|X · (B g) − S|²`. X es la mezcla filtrada por el pasaaltos, S es la voz limpia original y B interpola las 22 ganancias con los triángulos del DSP. Uso la ventana de 960 muestras, salto de 480 y los 400 bins que cubren las bandas. Guardo la diagonal, los productos entre bandas vecinas, la correlación con la voz y la energía limpia. Así, atenuar un componente fuerte de voz puede costar mucho más que equivocarse en una banda de poca energía.
2. [balance.py](training/balance.py) normaliza ese error por el error espectral medio del incorporado en cada secuencia. Incluye el máximo entre la ganancia predicha y 0,6 veces la previa. Es una aproximación que omite el filtro de tono y la reconstrucción por solapamiento. En tramas omitidas por silencio se enmascara la pérdida y el suavizado aproximado decae, mientras el DSP conserva la ganancia. Solo la CLI completa decide la calidad final.
3. En `pauses` las tramas con energía limpia exactamente nula pesan tres veces en el término espectral. Se suma 0,35 veces la pérdida original, incluido su término VAD, y 0,20 veces el ECM de VAD enmascarado. Adam FP32, tasa 0,00012, gradiente limitado a norma 1, cuantización simulada i8, semilla 1729, lotes de 64 secuencias y gradiente truncado cada 50 tramas. Guardé hasta 1280 pasos y seleccioné el 960, tras 24 lotes completos.
4. [calibrate.py](training/calibrate.py) multiplica por 1,2 los pesos y sesgos de la salida de ganancias del checkpoint ya cuantizado. Vuelve a redondear y saturar a i8. Esta operación acentúa la separación entre ganancias altas y bajas. No modifica la salida VAD ni añade procesamiento en ejecución. El error Rust/PyTorch pequeño descarta una divergencia importante entre implementaciones, pero no mide por sí solo el efecto de cuantizar.

### Comparación en validación

Los cambios son medias en dB frente al incorporado en las 12 mezclas de validación. Las columnas de victorias están en orden SI-SDR / SNR / pausas. El peor cambio de SNR es el mínimo entre clips.

| Variante | Δ SI-SDR | Δ SNR | Δ pausas | Victorias | Peor Δ SNR |
|---|---:|---:|---:|---:|---:|
| T4 anterior, 7040 | −0,028 | −0,019 | −2,645 | 2 / 2 / 9 | −0,717 |
| T4, 11 520 | +0,156 | +0,156 | −2,745 | 3 / 1 / 9 | −0,737 |
| energy, 960 | +0,759 | +0,716 | −1,531 | 12 / 12 / 8 | +0,082 |
| frozen, 960 | +0,743 | +0,701 | −1,218 | 12 / 12 / 7 | +0,125 |
| anchored, 960 | +0,585 | +0,559 | −0,497 | 12 / 12 / 7 | +0,089 |
| mild, 960 | +0,676 | +0,641 | −1,643 | 11 / 11 / 9 | −0,238 |
| quiet, 960 | +0,738 | +0,703 | −5,316 | 11 / 12 / 10 | +0,109 |
| soft, 960 | +0,765 | +0,727 | −3,528 | 12 / 12 / 9 | +0,116 |
| pauses, 960 | +0,731 | +0,692 | −2,752 | 12 / 12 / 9 | +0,061 |
| **pauses, 960 × 1,2** | **+0,836** | **+0,808** | **−5,133** | **12 / 12 / 11** | **+0,199** |
| pauses, 960 × 1,5 | +0,881 | +0,860 | −7,299 | 12 / 11 / 11 | −0,228 |
| pauses, 1280 × 1,2 | +0,871 | +0,846 | −5,373 | 12 / 12 / 10 | +0,012 |

* Primero evalué los [21 checkpoints existentes](training/results/balance/existing.jsonl). Ninguno alcanzó ocho victorias en ambas métricas. En las [siete corridas](training/results/balance/training.json) comparé [45 exportaciones](training/results/balance/runs.jsonl). `frozen` congela las tres primeras capas, `anchored` y `mild` penalizan alejarse del incorporado a ≥10 dB o sin ruido, y `quiet` y `soft` penalizan la potencia logarítmica en pausas.
* Comparé [escalas pequeñas](training/results/balance/sharp.jsonl), [escalas mayores](training/results/balance/steeper.jsonl), [otros pasos](training/results/balance/last.jsonl) y [pérdidas tras redondear](training/results/balance/scales-loss.jsonl). Prioricé que mejoraran medias y medianas, el margen del peor clip de fidelidad y la reducción de ruido. La selección fue manual. La escala 1,5 sacrificaba SNR en un clip. Frente al paso 1280 con escala 1,2, el 960 deja más margen en la peor SNR y menor aumento máximo de ruido en pausas (+4,891 frente a +5,725 dB). La pérdida de validación PyTorch pasa de 0,102129 a 0,111481 al calibrar el paso elegido y sigue por debajo del incorporado.
* Con [60 remezclas](training/results/balance/remix-scales.jsonl) de los bloques reservados para validación, el elegido gana 59/60 en SI-SDR y SNR, con medias +0,679 y +0,633 dB y peores caídas de 0,024 y 0,030 dB. Gana 55/60 en pausas, media −5,769 dB y peor aumento +3,016 dB. El [paso 1280 × 1,2](training/results/balance/remix-last.jsonl) da +0,710 y +0,668 dB, con peores caídas de 0,032 y 0,044 dB. Son más combinaciones de validación, sin nuevos hablantes ni entornos independientes.

### Diagnóstico por banda

El [desglose de validación](training/results/balance/bands.json) distribuye a partes iguales los términos compartidos entre bandas adyacentes. La tabla expresa el cambio del error espectral como porcentaje del error total del incorporado, promediado por nivel de entrada. Valores negativos significan menos error. Las columnas de bandas del nuevo suman su total salvo redondeo.

| Entrada, dB | Anterior total | Nuevo total | Bandas 0–1 | 2–8 | 9–15 | 16–21 |
|---:|---:|---:|---:|---:|---:|---:|
| −5 | −25,34 | −38,31 | −6,15 | −30,87 | −1,38 | +0,09 |
| 0 | +2,29 | −11,16 | −3,03 | −8,13 | +0,07 | −0,07 |
| 5 | +0,56 | −8,79 | −3,79 | −3,50 | −1,19 | −0,30 |
| 10 | +0,03 | −2,70 | −2,09 | −0,55 | −0,03 | −0,02 |
| 15 | −3,17 | −3,24 | −2,87 | −0,41 | +0,41 | −0,36 |
| 20 | +0,42 | −6,25 | −2,39 | −0,73 | −0,04 | −3,08 |

A 20 dB, las bandas 0–1 aportaban +3,42 puntos de error con el candidato anterior y ahora aportan −2,39. A −5 dB, la mayor parte de la mejora sigue concentrada en las bandas 2–8. El nuevo ajuste conserva la mejora con mucho ruido y corrige el deterioro agregado de la aproximación a 0, 5, 10 y 20 dB.

## Reproducción y límites

Ejecutar desde la raíz con el entorno y la caché originales. Para crear una caché desde cero en otro directorio de trabajo, seguir [la preparación original](ENTRENAMIENTO-RESULTADOS.md) con los mismos tres archivos. Las siguientes órdenes reutilizan la caché instalada y crean directorios nuevos. La primera sección solo entrena y valida. El nombre de corrida es independiente de la semilla.

```bash
set -e
source /home/ubuntu/nnnoiseless-train-venv/bin/activate
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
sha256sum -c training/results/inputs.sha256
sha256sum -c training/results/cache.sha256
cargo build --locked --release --bin nnnoiseless --example training_features
work=$(mktemp -d training/cache/revision.XXXXXX)
run=$(basename "$work")
models=training/checkpoints/balance

# Los 21 checkpoints T4 deben estar presentes para repetir esta comparación.
python training/waveform.py "$work/existing.jsonl" --checkpoints "$work/old"

# Construir una sola vez sobre la misma caché de entrenamiento.
test -f training/cache/balance-train.npy || python training/spectral.py
test -f training/cache/balance-reference.npy || python training/balance.py reference
python training/balance.py "$run" --groups 24 --pause 2 --feature 0.35
python training/waveform.py "$work/validation.jsonl" "$models/$run"/step-*.rnn
python training/calibrate.py "$work/cal" "$work/scales.jsonl" "$models/$run/step-960.rnn" --scales 1.2
model="$work/cal/$run-step-960-1.2.rnn"
cmp "$model" training/candidate-balanced.rnn
python training/robustness.py "$work/remix.jsonl" "$model"
python training/val_loss.py src/weights.rnn "$model"
python training/diagnose.py training/candidate.rnn "$model" > "$work/bands.json"
```

Las [configuraciones completas](training/results/balance/training.json) contienen los argumentos de cada corrida. Los parámetros ausentes en las primeras corridas, `anchor` y `quiet`, valen cero. Para reproducir las exploraciones de escala se usa `calibrate.py` con los checkpoints indicados en cada JSONL y los factores de sus nombres de archivo. La exploración original continuó hasta 32 lotes. Tras congelar el candidato, repetí los 24 primeros lotes desde el incorporado con el código final, sin tocar la prueba. Los seis checkpoints hasta el paso 960 y el archivo calibrado coincidieron byte a byte con los originales. La [repetición en validación](training/results/balance/repeat.jsonl) recuperó el mismo SHA-256 y las mismas métricas.

Para auditar independientemente los pesos fijos basta con la caché original, los archivos fuente de validación para el cronometraje y la CLI release. En Linux se requiere GNU time en `/usr/bin/time`. No reutilizar estas cifras de prueba para elegir otro modelo.

```bash
set -e
source /home/ubuntu/nnnoiseless-train-venv/bin/activate
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
audit=$(mktemp -d training/cache/audit.XXXXXX)
model=training/candidate-balanced.rnn
sha256sum -c training/results/balance/selected.sha256
cargo build --locked --release --bin nnnoiseless
cargo fmt --all -- --check
cargo test --locked --all-targets
python -m unittest discover -v -s training
mkdir "$audit/base" "$audit/new"
NNN_OUTPUT_DIR="$audit/base" python training/model.py src/weights.rnn > "$audit/base.json"
NNN_OUTPUT_DIR="$audit/new" python training/model.py "$model" > "$audit/new.json"
python training/audit.py test "$model" "$audit/test.json"
python training/pause_cost.py "$audit/test.json" > "$audit/pause-cost.json"
python training/audit.py benchmark "$model" "$audit/benchmark.json" --pairs 24
```

Con rustc 1.100.0 se completaron los 66 tests activos de `cargo test --locked --all-targets`, incluidos los dos de modelos v2. El único test omitido por defecto, `predict_cache`, pasó explícitamente para cada modelo en release. Pasaron los seis tests de Python y el control de formato Rust.

Los bloques reservados son disjuntos por muestras. No se ha demostrado separación por locutor o entorno y solo hay tres bloques de primer plano en cada reserva. Las 12 mezclas de prueba son evidencia limitada. Se mantienen las [salvedades de procedencia y derechos de redistribución](ENTRENAMIENTO-RESULTADOS.md) del PR. Confirmar los permisos de los pesos derivados antes de cualquier publicación. No se incluyó audio en Git.
