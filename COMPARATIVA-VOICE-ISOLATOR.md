# RNNoise frente a Inworld Voice Isolator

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
