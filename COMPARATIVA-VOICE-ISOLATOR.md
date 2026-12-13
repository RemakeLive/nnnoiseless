# RNNoise frente a Inworld Voice Isolator

**Veredicto. No supera a Inworld y no recomiendo sustituir `best`.** En las 72 mezclas externas el candidato elegido en validación, [RNNoise VI 512](training/candidate-vi512.rnn), obtuvo **9,09 dB de SI-SDR**. Inworld dio **16,82 dB offline** y **15,81 dB en streaming**. El preset `best` dio 9,30 dB. El coste mono de todos los candidatos quedó holgadamente por debajo de 10 ms por trama, pero multiplicar la anchura no resolvió la separación.

La mejora comprobada frente a `best` fue una reducción media del residual de **4,86 dB en los seis clips de solo ruido**, favorable en los seis, y de 0,57 dB en pausas, favorable en 24 de 39. Hay una contrapartida. El candidato pierde 0,09 dB de SNR limpia en promedio y presenta un fallo grave con voz baja y helicóptero. El [control 256](training/candidate-control256.rnn) consiguió resultados comparables sin profesor a una tercera parte del tiempo de CLI de VI 512. No hay evidencia de beneficio general por destilación en esta prueba.

## Prueba externa única

[Congelación](training/results/vi/frozen.json) en el commit local `7a5247f`, antes de construir los pares externos. Se evaluaron los ocho RNNoise y ambos Inworld una vez por clip. Mantuve el modelo elegido aunque otros obtuvieran una media mejor. No ajusté nada después. Se usaron 40 locutores, 78 enunciados diferentes y 117 fuentes de ruido distintas. Estas cifras describen este conjunto y este equipo.

Cada celda de calidad recoge **media / mediana** en dB o dBFS. SI-SDR y SNR corresponden a 72 mezclas, pausas a las 39 con ventanas completas en silencio, voz limpia a 6 y solo ruido a 6. G/E/P cuenta victorias, empates y derrotas en SI-SDR frente a `best`. Peor Δ es la diferencia pareada más desfavorable e indica el índice desde cero. En el caso 84 de silencio todos devolvieron cero en PCM16. Las filas VI 256/384/512 son alumnos RNNoise.

| Sistema | SI-SDR | SNR | Pausas | SNR limpia | Solo ruido | G/E/P | Peor Δ (índice) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 9,13 / 10,30 | 9,83 / 10,67 | −64,42 / −60,30 | 15,49 / 15,03 | −55,33 / −53,83 | 22/0/50 | −3,68 (4) |
| Fast | 9,09 / 10,67 | 9,90 / 10,82 | −65,30 / −59,21 | 15,41 / 15,02 | −53,25 / −54,83 | 20/0/52 | −3,34 (16) |
| Balanced | 9,33 / 10,94 | 10,08 / 11,16 | −64,43 / −60,10 | 15,47 / 15,02 | −54,39 / −55,78 | 35/0/37 | −2,56 (12) |
| Best | 9,30 / 11,09 | 10,15 / 11,27 | −66,83 / −62,57 | 15,33 / 15,09 | −51,21 / −53,56 | 0/72/0 | — |
| Control 256 | 9,12 / 10,95 | 10,16 / 11,13 | −67,33 / −63,74 | 15,27 / 15,04 | −56,10 / −59,59 | 44/0/28 | −14,37 (3) |
| VI 256 | 9,09 / 10,94 | 10,16 / 11,15 | −67,40 / −63,64 | 15,27 / 15,03 | −56,07 / −59,58 | 44/0/28 | −16,58 (3) |
| VI 384 | 9,07 / 10,90 | 10,16 / 11,12 | −67,45 / −63,45 | 15,24 / 15,04 | −56,14 / −59,51 | 42/0/30 | −17,75 (3) |
| VI 512 | 9,09 / 10,91 | 10,16 / 11,14 | −67,39 / −63,55 | 15,25 / 15,04 | −56,07 / −59,50 | 42/0/30 | −16,34 (3) |
| Inworld offline | 16,82 / 17,38 | 16,94 / 17,46 | −90,45 / −84,72 | 48,05 / 51,04 | −47,20 / −51,69 | 70/0/2 | −5,09 (69) |
| Inworld streaming | 15,81 / 16,26 | 15,98 / 16,37 | −80,89 / −77,00 | 37,90 / 38,38 | −63,65 / −59,14 | 66/0/6 | −8,01 (15) |

### SI-SDR media por condición externa

Cada fila agrupa las mezclas por un solo factor. G/E/P compara VI 512 con `best`. Los estratos de factores distintos comparten ejemplos.

| Condición | n | Best | VI 512 | Inworld offline | Inworld streaming | G/E/P |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SNR -5 dB | 12 | −0,23 | −1,55 | 9,04 | 7,85 | 7/0/5 |
| SNR 0 dB | 12 | 5,11 | 5,03 | 13,32 | 11,64 | 5/0/7 |
| SNR 5 dB | 12 | 9,03 | 9,05 | 17,19 | 16,61 | 8/0/4 |
| SNR 10 dB | 12 | 11,91 | 11,90 | 18,05 | 17,12 | 7/0/5 |
| SNR 15 dB | 12 | 14,26 | 14,31 | 21,15 | 19,94 | 7/0/5 |
| SNR 20 dB | 12 | 15,73 | 15,80 | 22,19 | 21,72 | 8/0/4 |
| Sin primer plano | 36 | 9,95 | 9,56 | 18,12 | 16,99 | 23/0/13 |
| Con primer plano | 36 | 8,66 | 8,62 | 15,53 | 14,64 | 19/0/17 |
| Sin pausa inducida | 36 | 8,76 | 8,80 | 15,90 | 15,11 | 21/0/15 |
| Con pausa inducida | 36 | 9,85 | 9,38 | 17,75 | 16,52 | 21/0/15 |
| Nivel 120 | 24 | 9,48 | 8,92 | 17,29 | 16,04 | 18/0/6 |
| Nivel 1200 | 24 | 9,67 | 9,60 | 17,43 | 15,96 | 14/0/10 |
| Nivel 5000 | 24 | 8,76 | 8,76 | 15,75 | 15,45 | 10/0/14 |

### Qué cambió y dónde falla

| Diferencia media de VI 512 | Δ SI-SDR e intervalo del 95 % | Δ SNR e intervalo del 95 % | G/E/P SI-SDR | G/E/P SNR |
|---|---:|---:|---:|---:|
| Frente a Best | −0,212 [−0,746, +0,068] | +0,005 [−0,066, +0,070] | 42/0/30 | 43/0/29 |
| Frente a Inworld offline | −7,733 [−9,159, −6,550] | −6,783 [−7,678, −5,852] | 2/0/70 | 2/0/70 |
| Frente a Inworld streaming | −6,724 [−8,158, −5,465] | −5,822 [−6,759, −4,823] | 6/0/66 | 7/0/65 |

- **El caso 3 concentra la peor pérdida.** Locutor 6930, helicóptero, −5 dB, pausa y nivel 120. SI-SDR de −12,63 dB con `best`, −28,97 con VI 512, −27,00 con el control, +11,42 offline y +10,08 streaming. La caída de VI 512 es de 16,34 dB frente a `best` y 40,40 dB frente a offline. La salida de VI 512 tiene muy poca correlación con la referencia. En SNR la peor pérdida frente a `best` fue de 1,39 dB en el 34 (reloj y perro). No excluí valores extremos. La mediana de las diferencias pareadas de SI-SDR frente a `best` fue +0,051 dB, que es una estadística distinta de restar las dos medianas.
- **Excepciones frente a Inworld.** VI 512 obtuvo mayor SI-SDR que ambos modos en 68 (helicóptero y llanto, 20 dB) y 69 (olas y estornudo, 20 dB). En 68 la correlación de Inworld alcanzó su máximo a +1 muestra offline y +2 en streaming. En los otros 77 casos con voz fue cero en ambos modos. Conservo la puntuación directa y no atribuyo esa victoria exclusivamente a la separación. En 69 las tres salidas dieron retardo cero y VI 512 obtuvo 18,11 frente a 12,83 y 13,42 dB. También ganó a streaming en 6, 15, 36 y 49. Ningún estrato completo de la tabla favorece al alumno frente a Inworld.
- **Residual.** En pausas VI 512 dejó 23,05 dB más que offline y 13,50 dB más que streaming. En ruido sin voz dejó 8,87 dB menos que offline (5/6 victorias) pero 7,58 dB más que streaming (2/6). La pérdida de 50,85 dB frente a streaming en el 78, un reloj de nivel bajo, pesa mucho en esa media. La mediana de solo ruido es ligeramente más baja para VI 512 que para streaming. Ambos Inworld conservaron mejor la voz limpia en los seis casos.
- **Cambio de dominio.** La mejora en SI-SDR de validación frente a `best` no se sostuvo. En esta prueba los intervalos de SI-SDR y SNR frente a `best` incluyen cero. La diferencia de SNR frente al original sí fue favorable, +0,324 dB [0,080, 0,559], con SI-SDR −0,040 dB [−1,020, +0,528]. Mantendría los candidatos como experimentos. Para investigar la brecha, la primera cuestión es cuánto se puede recuperar preservando la fase de la voz y usando más resolución espectral, con otra reserva independiente.

## Protocolo y techo antes de entrenar

Cada sistema recibe el mismo PCM mono i16le a 48 kHz. Los 85 pares de 20 s de validación coinciden, SHA-256 por SHA-256, con el [manifiesto anterior](training/results/variants/validation.jsonl). Volví a ejecutar la CLI release. Las tres métricas de los cuatro RNNoise coincidieron en los 85 casos con las archivadas. La rejilla incluye 72 mezclas (6 SNR × 2 opciones de primer plano × 2 de pausas × 3 niveles), 6 de voz limpia, 6 de ruido sin voz objetivo y silencio. Los niveles 120/1200/5000 son nominales en unidades PCM. Una escala común limita los picos a 31000. Cada registro incluye la escala efectiva.

- SI-SDR centrada y SNR directa contra la voz original, en dB. Más alto es mejor. Se evalúa la señal completa sin buscar un desfase, reajustar volumen, filtrar la referencia ni recortar los bordes. Solo la proyección propia de SI-SDR admite cambio de escala.
- Residual RMS en dBFS sobre ventanas completas de 100 ms con referencia digital cero. Más negativo es mejor. En validación hay 41 mezclas con ventanas válidas, incluidas pausas naturales. Ausencia de ventanas o de voz se representa con `null` en las métricas correspondientes. −210,31 dBFS es el suelo numérico de la suite para cero exacto, no una resolución acústica. Las medias en dB dan igual peso a cada caso definido. Un solo cero puede mover mucho la media de pausas.
- Voice Isolator usa `isolate` en CUDA fp32 y la CLI Rust usa pesos i8 con cálculo f32. Convierto la salida de VI a la escala de la CLI con redondeo al entero más próximo, mitades hacia fuera y saturación i16. Los JSONL conservan además las métricas flotantes de VI y de los oráculos. Las salidas originales quedan fuera de Git.
- RNNoise compensa una trama de 480 muestras (10 ms) mediante arranque y drenaje, sin anticipación opcional. La versión offline de VI puede acceder al futuro en ventanas de 8 s con solape de 2 s. Streaming usa el checkpoint realtime con dos tramas de anticipación (20 ms), latencia algorítmica declarada de 3008 muestras (62,67 ms) e incluye vaciado. El modo de archivo agrupa tramas disponibles. El tiempo total no predice el de cada entrega de micrófono. Mido aparte el máximo de correlación con la voz limpia en ±4800 muestras. Es un diagnóstico, nunca una corrección.

### Oráculo de 22 bandas

El [solucionador](training/vi_oracle.py) conoce la voz limpia y el clip completo. Ajusta las 22 ganancias reales entre 0 y 1 de cada ventana de 960 muestras para minimizar el error cuadrático **de onda** tras interpolación triangular, transformada inversa, ventana y suma solapada con salto 480. Incluye los bordes y anula los bins desde 20 kHz. La primera versión conserva el paso alto de RNNoise en precisión de SciPy. Una segunda lo omite para aislar su efecto. Ambas prescinden del suavizado temporal, de la rama especial de silencio y del filtro de tono dependiente de las ganancias.

Para el operador lineal A y el error f(g) = ‖Ag − s‖², la tangente da la cota inferior f(g) − Σ[gᵢ ∂ᵢf − min(0, ∂ᵢf)] sobre la caja. Al convertirla a SNR se obtiene una cota superior numérica para ese operador antes de cuantizar. Tras 40 pasos acelerados la distancia al valor alcanzado fue inferior a 0,0015 dB en las 72 mezclas de ambas versiones. Es una cota para SNR en ese DSP simplificado. SI-SDR se mide en la solución de SNR. La fase que puede cambiar el filtro de tono y el redondeo de Rust impiden afirmar que sea un teorema sobre toda salida de la CLI.

| Validación previa | SI-SDR media | SNR media | SNR de voz limpia |
|---|---:|---:|---:|
| Original | 12,01 | 12,42 | 19,44 |
| Fast | 12,61 | 12,98 | 19,74 |
| Balanced | 12,64 | 13,00 | 19,75 |
| Best | 12,78 | 13,15 | 19,73 |
| Oráculo con paso alto | 14,27 | 14,50 | 19,92 |
| Oráculo sin paso alto | 17,94 | 18,05 | 55,65 |
| VI offline | 20,52 | 20,56 | 54,14 |
| VI streaming | 19,56 | 19,64 | 39,54 |

VI offline supera la cota flotante con paso alto en **69/72** mezclas (excepciones 22, 49 y 56). Streaming la supera en **68/72** (también falla en 6). Incluso sin paso alto son 61/72 y 56/72. El paso alto explica buena parte de la degradación en voz limpia. Eliminarlo solo en el simulador deja una brecha considerable en separación. El salto de 13,15 a 14,50 dB con acceso a la referencia sugiere un margen pequeño para aprender mejores máscaras dentro del DSP actual. Aumentar una GRU sigue dejando 22 ganancias sin control arbitrario de fase. Por eso limité el experimento a tres anchuras y un control emparejado.

El máximo de correlación de VI quedó en cero muestras para los 78 casos con voz en ambos modos. En RNNoise fue 0 o −1. No hay evidencia de retardo fijo residual que justifique desplazar un sistema. Los [datos del oráculo y de RNNoise](training/results/vi/val-base.jsonl), la [ablación sin paso alto](training/results/vi/val-raw.jsonl), [offline](training/results/vi/val-offline.jsonl) y [streaming](training/results/vi/val-streaming.jsonl) guardan las medidas por caso.

## Datos y límites de la evidencia

- Entrenamiento y validación usan los [subconjuntos locales de Xiph](training/results/inputs.sha256) y la partición histórica de [prepare.py](training/prepare.py), por bloques completos de 20 s. El generador comprueba pertenencia a `train` y disjunción con los índices reservados. No leí las mezclas, predicciones ni métricas de la antigua prueba para este experimento. Se mantienen los límites de [procedencia de Xiph](ENTRENAMIENTO-RESULTADOS.md). No se conocen todos los offsets, locutores, entornos ni derechos de los fragmentos. El catálogo de corpus de la receta no identifica cada corte. Los pesos derivados requieren revisión de permisos antes de publicarse.
- A las 1024 secuencias de la caché añadí 1536 nuevas (1396 mezclas, 70 de ruido, 70 limpias) con cambios de nivel, desplazamiento de ruido, filtrado aleatorio, SNR entre −8 y +24 dB y hasta cuatro pausas. Son 14,22 h de **mezclas**, con reutilización de 225 bloques de voz, 113 de fondo y 28 de primer plano. La separación por muestras de validación no demuestra independencia por hablante.
- El profesor y las dos referencias proceden de Inworld AI, [código y pesos Apache-2.0](https://huggingface.co/inworld/voice-isolator), repositorio local en `888c4d4c8a74d7edd8ae9973e21de989060d0b3e` con optimizaciones para T4, pesos de la revisión `9b0285b3fe8403aa8e2f1dbb2165a80a4294c970` verificados por el registro. El `NOTICE` declara también datos privados de preentrenamiento. No se redistribuyen el profesor ni el audio.
- La prueba externa usa [LibriSpeech SLR12](https://www.openslr.org/12/) de V. Panayotov y colaboradores, `test-clean` CC BY 4.0. [ESC-10](https://github.com/karolpiczak/ESC-50/tree/33c8ce9eb2cf0b1c2f8bcf322eb349b6be34dbb6) de K. J. Piczak aporta 117 grabaciones diferentes de Freesound, solo filas `esc10=True` bajo CC BY. [Créditos por archivo](https://github.com/karolpiczak/ESC-50/blob/33c8ce9eb2cf0b1c2f8bcf322eb349b6be34dbb6/LICENSE). La selección por metadatos es anterior a la congelación. El primer acceso a las ondas para construir casos queda después. Los identificadores se guardan con cada par.
- El [generador externo](training/vi_external.py) conserva las 85 condiciones pero usa 5 s por clip. Toma los primeros 5 s de enunciados de al menos esa duración, como máximo dos por locutor, remuestrea voz de 16 y ruido de 44,1 kHz a 48 kHz por filtrado polifásico y normaliza cada pista. Combina lluvia, mar, fuego, helicóptero o reloj con un segundo evento opcional de perro, gallo, estornudo, motosierra o llanto. Las pausas inducidas ocupan de 2 a 3 s con rampas de 10 ms. En estos datos la palabra «limpia» designa la pista de referencia, que puede tener ruido propio.
- Se trata de lectura inglesa de banda limitada y sonidos seleccionados, con menos contexto que Xiph. Son corpus externos al ajuste local, sin una garantía sobre coincidencias desconocidas con el preentrenamiento de terceros. Los rangos de incertidumbre usan 10 000 remuestreos de locutores completos con reposición y percentiles 2,5 y 97,5 para la media pareada de las mezclas. No cubren el cambio de dominio ni la selección en validación. Las métricas de onda no miden por sí solas inteligibilidad, naturalidad o identidad vocal.

## Ajuste y selección

Partí de `variant-large.rnn` y conservé las anchuras 24/24/48 de entrada, voz y ruido. Amplié solo la GRU de supresión de 160 a 256, 384 o 512. Las unidades añadidas empiezan sin conexiones salientes para preservar la función inicial. En la [prueba previa de coste](training/results/vi/cost-before.json) las tres dieron 0,096/0,160/0,232 ms por trama de media en la pasada mediana de 120 s. Se justificaba probar las tres. Se mantiene el formato dinámico v2 con parámetros i8 a escala 1/256 y simulación del redondeo durante el entrenamiento.

- El [profesor offline](training/results/vi/teacher.jsonl) procesó las primeras 128 mezclas nuevas en fp16 para generar objetivos, aparte del benchmark fp32. En 127 su SNR superó tanto 4 dB como la SNR de entrada nominal. En ellas usé 65 % de error espectral frente a la referencia y 35 % frente al profesor en tramas con energía limpia. Las demás tramas conservan la referencia. Se interpolan los coeficientes lineales y constantes de la cuadrática, con el mismo espectro de entrada. La predicción de actividad y la pérdida de ganancias siguen ancladas a la verdad sintética.
- [Entrenamiento](training/vi_train.py) con semilla 1729, 96 grupos de 64 secuencias (8 del tramo del profesor por grupo), estado continuo dentro del clip, gradiente truncado cada 50 tramas y 3840 pasos Adam por corrida a 0,00006. La pérdida aproxima el error espectral normalizado respecto a `best` con decaimiento 0,6, penalización logarítmica en pausas, ganancias y VAD. El control de 256 usa idénticos datos, lotes e inicialización con toda la supervisión sintética. Tiempos de ajuste del control y de generación del profesor se solaparon, por lo que no los comparo como benchmark de velocidad.
- [Selección](training/vi_select.py) sobre las 85 ondas de validación tras exportar i8 en los pasos 640, 1280, 2560 y 3840. Pruebo además pendientes ×1,1 y ×1,2 en la capa de ganancias del mejor paso por corrida. Ordeno por la semisuma de SI-SDR y SNR medias de las mezclas. Resto la caída de SNR limpia que exceda 0,2 dB respecto a `best` y 0,1 veces cada aumento del residual que exceda 1 dB en ruido o en pausas. El máximo de las cuatro corridas determina la elección principal. La prueba externa no interviene en el orden.

| Candidato | Paso | Factor | SI-SDR | SNR | Pausas dBFS | Solo ruido dBFS | SNR limpia | Puntuación |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [Control 256](training/results/vi/control256-sweep.jsonl) | 1280 | 1,1 | 12,8790 | 13,2318 | −82,86 | −66,62 | 19,730 | 13,05538 |
| [VI 256](training/results/vi/vi256-sweep.jsonl) | 1280 | 1,1 | 12,8785 | 13,2323 | −82,96 | −66,46 | 19,729 | 13,05540 |
| [VI 384](training/results/vi/vi384-sweep.jsonl) | 1280 | 1,1 | 12,8792 | 13,2331 | −82,87 | −66,77 | 19,728 | 13,05619 |
| [VI 512](training/results/vi/vi512-sweep.jsonl) | 1280 | 1,1 | 12,8799 | 13,2333 | −82,80 | −66,97 | 19,725 | 13,05664 |

VI 512 ganó el orden numérico por 0,00125 dB frente al control. Muestro decimales para auditar la elección. La precisión de la comparación no permite atribuir importancia práctica a ese margen. Frente a `best` mejora 0,097 dB en SI-SDR y 0,088 dB en SNR de mezcla, con un residual medio 5,59 dB menor en pausas y 5,25 dB menor en solo ruido. Pierde 0,008 dB de SNR limpia. A igual anchura de 256 el profesor cambia la SI-SDR en −0,00049 dB y la SNR en +0,00051 dB. Esta prueba no separa los efectos del aumento de datos, los pasos adicionales, la calibración y el cambio de pérdida respecto a `best`. Una semilla tampoco estima la variabilidad del entrenamiento.

En validación, VI 512 gana a `best` en 57 de 72 mezclas por SI-SDR y en 58 por SNR. La peor caída es 0,13 dB de SI-SDR en el índice 11 y 0,34 dB de SNR en el 3. En pausas gana 33 de 41 y pierde hasta 6,00 dB en el 71. Frente a Inworld offline pierde las 72 mezclas por SI-SDR y frente a streaming gana una. En cambio, deja menos residuo en 6 de 6 ruidos sin voz objetivo frente a offline y en 5 frente a streaming. Los promedios de solo ruido fueron −66,97, −49,08 y −54,75 dBFS respectivamente. El corpus puede contener voces de fondo. Esta comparación por energía no determina si había voces que debían conservarse.

## Coste y compatibilidad

En un Xeon Platinum 8259CL, Linux, release, un solo núcleo, [medí 12 000 llamadas](training/results/vi/frames.jsonl) a `process_frame` por modelo con el [ejemplo Rust](examples/vi_frame_cost.rs). Cien tramas de calentamiento, reinicio, luego las mezclas de validación 0/12/24/36/48/60 concatenadas, una por SNR, todas de nivel bajo. Ninguna de las 96 000 llamadas alcanzó 10 ms. El máximo observado fue 2,421 ms en el control 256. El p99 más alto fue 0,452 ms en VI 512. Son medidas de esta máquina, sin garantía de planificación en tiempo real.

Para la [CLI](training/results/vi/cost.json) usé cinco rondas rotadas tras calentar, sobre otra concatenación de validación de 120 s de la receta histórica. Incluye carga y E/S. Tiempo por trama calculado a partir de la mediana de las pasadas y factor respecto al original. RSS es la mediana de máximos del proceso. Los bytes corresponden al archivo, los MAC a matrices por trama activa sin DSP. El modo normal expande los parámetros i8 en memoria.

| RNNoise | Bytes | MAC/trama | p50 ms | p99 ms | CLI ms/trama | × original | RSS KiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original | 87 521 | 86 952 | 0,0377 | 0,0564 | 0,0445 | 1,00 | 4352 |
| Fast | 49 219 | 48 744 | 0,0301 | 0,0460 | 0,0376 | 0,85 | 4224 |
| Balanced | 87 571 | 86 952 | 0,0369 | 0,0554 | 0,0443 | 1,00 | 4352 |
| Best | 160 211 | 159 400 | 0,0517 | 0,0775 | 0,0574 | 1,29 | 4608 |
| Control 256 | 315 251 | 314 152 | 0,0991 | 0,1398 | 0,1014 | 2,28 | 5096 |
| VI 256 | 315 251 | 314 152 | 0,1014 | 0,1438 | 0,1014 | 2,28 | 5092 |
| VI 384 | 607 987 | 606 504 | 0,2218 | 0,2948 | 0,2002 | 4,50 | 6528 |
| VI 512 | 999 027 | 997 160 | 0,3456 | 0,4519 | 0,3156 | 7,10 | 8576 |

En Tesla T4, llamadas a `isolate` sincronizadas de extremo a extremo sin carga de pesos ni E/S de archivo. Mediana de las últimas 84 llamadas de validación. Pico de asignación PyTorch en CUDA y máximo residente del proceso anfitrión, métricas distintas que no se suman.

| VI fp32 | Parámetros | Bytes de pesos | s/20 s | ms/10 ms de audio | VRAM MiB | RSS MiB |
|---|---:|---:|---:|---:|---:|---:|
| Offline | 64 047 112 | 256 260 128 | 3,293 | 1,647 | 1363 | 1269 |
| Streaming | 58 178 056 | 232 780 800 | 3,404 | 1,702 | 1690 | 1339 |

Por segundo de audio, estas rutas de VI en GPU tardaron aproximadamente 5,2× y 5,4× lo de la CLI VI 512 en CPU. Es una comparación de despliegues y tamaños de entrada distintos, no de FLOPS ni de velocidad en el mismo dispositivo. «VI 512» designa al alumno RNNoise de 998 959 parámetros. No lleva al profesor en inferencia.

Los [cuatro candidatos](training/results/vi/val-candidates.jsonl) reconstruyen exactamente sus bytes i8. En 170 000 tramas de validación por modelo, diferencia absoluta máxima Rust/PyTorch de ganancias y VAD 0,00010914 (tolerancia 0,001). Se mantienen intactos los presets y el original. Para probar los pesos nuevos se usa `--model`, sin crear un preset público.

```bash
target/release/nnnoiseless --model training/candidate-vi512.rnn entrada.wav salida.wav
target/release/nnnoiseless --model training/candidate-control256.rnn entrada.wav control.wav
target/release/nnnoiseless --preset best entrada.wav anterior.wav
```

## Cómo reproducir

Desde la raíz del clon en la máquina de referencia, con Cargo 1.100.0, NumPy 2.2.6, SciPy 1.15.3, soundfile 0.14.0, PyTorch 2.9.1+cu128 para RNNoise y 2.11.0+cu130 para VI. El modo `check` reconstruye los i8 a partir de sus checkpoints anteriores a la calibración, valida hashes y regenera los dos CSV en un directorio temporal. No ejecuta la prueba externa.

```bash
P=/home/ubuntu/nnnoiseless-train-venv/bin/python
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
cargo build --locked --release --bin nnnoiseless --example training_features --example vi_frame_cost
cargo test --locked --release
"$P" -m unittest discover -s training
bash training/vi_reproduce.sh check
```

El [guion completo](training/vi_reproduce.sh) enumera los comandos en orden. `bash training/vi_reproduce.sh full` crea una copia temporal del código confirmado en HEAD y una evaluación independiente, sin sobrescribir los informes. Necesita la [caché de entrenamiento exacta](training/results/vi/cache.sha256), los tres PCM Xiph identificados por hash, los dos entornos y el registro local de Hugging Face poblado. Descarga LibriSpeech y los clips de ESC-10 para su propia pasada final. Las variables `PYTHON_RN` y `VI_REPO` permiten indicar rutas diferentes. No hace falta ejecutar `full` para comprobar la entrega. Los tiempos varían y no se presupone determinismo bit a bit de un nuevo entrenamiento CUDA en otra pila.

Los [CSV de validación](training/results/vi/validation.csv) y [prueba externa](training/results/vi/final.csv) comparan cada modelo con `best`, offline y streaming. `delta` es sistema menos referencia en la métrica original. `worst_gain` orienta el signo para que una pérdida sea negativa, también en residuo. `worst_index` apunta al índice desde cero de [RNNoise](training/results/vi/final-rn.jsonl) y [VI](training/results/vi/final-vi.jsonl). El primer registro da los casos y los siguientes las medidas por sistema. [Resumen e intervalos](training/results/vi/summary.json). Las líneas de cada barrido incluyen los cuatro pasos y dos calibraciones. Los checkpoints conservados permiten recuperar los candidatos sin reentrenar.
