# Ajuste real en Tesla T4

**Conservar los pesos incorporados.** El [candidato v2](training/candidate.rnn) reduce la pérdida de validación un 44,1 %, pero la SI-SDR de la CLI baja en 9 de 12 mezclas de prueba. La media sube apenas 0,096 dB, influida por una mejora de 3,30 dB en el primer clip. Ninguna prueba de escucha respalda un cambio de modelo.

## Evidencia

| Métrica | Mezcla | Incorporado | Candidato |
|---|---:|---:|---:|
| Pérdida en validación, Rust | — | 0,143702 | 0,080300 |
| Pérdida en prueba, Rust | — | 0,146709 | 0,072896 |
| ECM del VAD en prueba | — | 0,10049 | 0,03973 |
| SI-SDR de prueba (dB) | 7,498 | 12,617 | 12,713 |
| SNR de prueba (dB) | 7,500 | 12,950 | 12,984 |
| Ruido en pausas (dBFS) | −37,06 | −61,17 | −65,47 |

[Audio por mezcla](training/results/audio.json) muestra medias aritméticas en dB de los 12 clips de 20 s. SI-SDR usa señales centradas y proyección sobre voz limpia. SNR usa el error directo. Se midió el RMS residual en ventanas completas de 100 ms con referencia digitalmente nula. La CLI produjo 960 000 muestras por archivo.

Antes del ajuste se compararon Rust y PyTorch en 24 secuencias completas, 48 000 tramas en total. Error absoluto máximo de 4,47×10⁻⁵ para el [incorporado](training/results/baseline.json) y 2,53×10⁻⁵ o menos para el [candidato](training/results/candidate.json). Tolerancia absoluta 0,001, relativa cero, por aproximaciones de tanh/sigmoide y orden de operaciones. El test de Rust verifica que `RnnModel::from_bytes` y `to_bytes` recuperan los 87 571 bytes exactos del candidato.

| Corrida independiente | Pasos | Pérdida primer → último paso | Pasos/s | Tramos/s | Secuencias/s | Pico asignado / reservado (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| [Prueba corta](training/results/smoke.jsonl) | 40 | 0,26052 → 0,09950 | 44,13 | 2824,2 | 70,61 | 68,77 / 142 |
| [Principal](training/results/t4.jsonl) | 12 800 | 0,26052 → 0,05220 | 57,84 | 3701,9 | 92,55 | 101,04 / 176 |

Ambas parten del incorporado con semilla 1729. Cada ejemplo por paso es un tramo de 50 tramas. Se cronometraron 0,906 s y 221,291 s de entrenamiento sincronizado, incluida la transferencia de lotes y excluidos calentamiento, captura de grafos CUDA, validación y escritura. Memoria del asignador de PyTorch. La pérdida media de los primeros y últimos 640 pasos fue 0,09072 y 0,05189. Validación tras la prueba corta de 0,11594. En la principal se guardó cada 640 pasos. El mínimo fue 0,08030 en el **paso 7040** y el último dio 0,08258. Se reexportó `training/checkpoints/t4/step-7040.pt` y se verificó igualdad con `best.rnn`.

## Datos y alcance

Se usaron los tres subconjuntos por rangos de [Xiph](https://media.xiph.org/rnnoise/data/) ya presentes en la máquina. Son PCM mono i16le a 48 kHz, 512 MiB de voz, 256 MiB de fondo y 64 MiB de primer plano. [Estas sumas](training/results/inputs.sha256) identifican los archivos exactos. Faltan los offsets de descarga, la versión de cada fuente y los identificadores de hablante y sesión. Se necesitan esos mismos archivos para repetir la corrida.

El código del crate se distribuye bajo [BSD-3-Clause](COPYING). La [receta de Xiph](https://github.com/xiph/rnnoise/tree/70f1d256acd4b34a572f999a05c87bf00b67730d) y su [lista de corpus](https://github.com/xiph/rnnoise/blob/70f1d256acd4b34a572f999a05c87bf00b67730d/datasets.txt) dan la procedencia general. No se ha confirmado una licencia común para los fragmentos ni permiso de redistribución de los pesos derivados. Revisar las licencias por fuente antes de publicar. El audio queda fuera de Git.

* Cada archivo se divide en bloques completos de 20 s y se permuta con semilla 1729. Se apartan dos grupos de ⌊10 %⌋ por fuente para validación y prueba antes de mezclar. Las 1024 mezclas de entrenamiento reutilizan fragmentos. En cada partición reservada hay 12 bloques distintos de voz y 12 de fondo, pero solo tres de primer plano. No se garantiza independencia por locutor o entorno.
* Cada secuencia tiene 2000 tramas de 480 muestras. Se normaliza por RMS, se añaden dos pausas con fundidos y, con probabilidad 0,7, ruido de primer plano a escala 0,2–1,4. SNR global uniforme de −5 a 20 dB, salvo las 55 secuencias limpias. Las reservas repiten dos veces −5, 0, 5, 10, 15 y 20 dB. La escala común protege los picos a 31 000. Sin reverberación añadida.
* Dos instancias de `DenoiseFeatures` aplican el mismo filtro pasaaltos y ventana a voz y mezcla alineadas. Cada fila f32 contiene 42 entradas de la mezcla, 22 objetivos `min(1, √(Evoz/Emezcla))` y VAD suave `clip((log10(max(1, ΣEvoz)) − 2)/2, 0, 1)`. Este VAD aproxima actividad por energía. Las bandas con Emezcla < 0,01 se enmascaran. En silencio del DSP se excluye toda la trama y se conserva el estado.

## Ajuste y selección

Inicialización desde `src/weights.rnn`. Densa tanh 42→24, GRU ReLU de voz 24→24, ruido 90→48 y supresión 114→96. Entradas de ruido [densa, voz, x] y de supresión [voz, ruido, x]. Puertas sigmoides z, r y candidato ReLU con `(r * h) @ Uc`. Estado `z * h + (1 − z) * c`. Salidas sigmoides 96→22 y 24→1. Se redondean pesos y sesgos en el avance con gradiente identidad, limitados a [−128, 127]/256. Exportación i8 por filas, cabecera NNNM v2, seis capas.

Pérdida media de `e² + 10e⁴`, con `e = √pred − √objetivo` por banda válida, más 0,1 veces el error cuadrático medio del VAD válido. Selección por menor pérdida de validación con cuantización simulada en CPU, sin usar las métricas de prueba. Adam FP32 a 0,00015, norma máxima del gradiente 1. Lotes de 64 secuencias muestreadas sin reemplazo dentro del lote. Se conserva el estado y se trunca el gradiente cada 50 tramas, 40 actualizaciones por lote. Se reinicia el estado entre lotes.

## Reproducción desde la raíz

Se usaron Python 3.10.12, NumPy 2.2.6, PyTorch 2.9.1+cu128, Tesla T4, controlador 580.196.07 y rustc 1.100.0. El entrenamiento requiere acceso a CUDA. La generación y las verificaciones funcionan en CPU. Los nombres de corrida deben ser nuevos para conservar checkpoints anteriores. La preparación regenera la caché. Las sumas de la caché corresponden a esta máquina AVX2+FMA y pueden variar con el DSP SIMD de otra CPU.

```bash
source /home/ubuntu/nnnoiseless-train-venv/bin/activate
sha256sum -c training/results/inputs.sha256
cargo build --locked --release --bin nnnoiseless --example training_features
python training/prepare.py --train 1024
sha256sum -c training/results/cache.sha256
python training/test_model.py
python training/model.py src/weights.rnn
python training/train.py smoke-repeat --groups 1
python training/train.py t4-repeat --groups 320 --every 16
python training/export.py training/checkpoints/t4-repeat training/cache/repeat.rnn
cmp training/cache/repeat.rnn training/checkpoints/t4-repeat/best.rnn
python training/model.py training/cache/repeat.rnn
python training/evaluate.py training/cache/repeat.rnn
cargo test --locked --all-targets
```

Para comprobar el candidato guardado basta con generar la caché y ejecutar `model.py` y `evaluate.py` sobre `training/candidate.rnn`. El primero ejecuta el test Rust `predict_cache` con el modelo indicado y comprueba las 23 salidas por trama. El segundo invoca la CLI sin opciones y con `--model` y verifica la longitud alineada, ya compensada por la CLI.

## Conservación y siguiente corrida

Se conservan fuera de Git los tres originales en `training/data/`, las características, manifiestos, referencias y salidas PCM en `training/cache/` y los 21 checkpoints con estados del optimizador, registros y mejores exportaciones en `training/checkpoints/{smoke,t4}/`. Permiten repetir la evaluación y reexportar otros pasos.

El presupuesto elegido fue de 20 480 secuencias procesadas, 20 veces el tamaño de la caché con remuestreo. Faltan 62 200 pasos respecto a 75 000. La validación dejó de mejorar después del paso 7040. Antes de ampliar, obtener fuentes identificadas y con licencias verificadas, separar por hablante y grabación y hacer escuchas ciegas. Con más datos, `python training/prepare.py --train 10000` crea unos 5,2 GB de características de entrenamiento y `python training/train.py escala --groups 1875 --every 16` ejecuta 75 000 pasos desde el incorporado. A la tasa medida serían unos 21,6 minutos de pasos, más preparación, validación y guardado. Generar más combinaciones sobre estos mismos archivos no aporta nuevos hablantes.
