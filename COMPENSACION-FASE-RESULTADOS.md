# Compensación de fase del paso alto

## Veredicto

La compensación de fase es una mejora medible y barata del camino RNNoise, pero no iguala a Inworld Voice Isolator. Se integra como opción explícita (`--phase-compensation` o `DenoiseParams::phase_compensation(true)`) y **no cambia el comportamiento por defecto** ni los presets. Conviene evaluarla auditivamente antes de considerar hacerla predeterminada.

## Qué corrige

RNNoise filtra la entrada con un paso alto antes del análisis y sintetiza desde esa señal filtrada. El filtro apenas atenúa voz por encima de las frecuencias más graves, pero sí altera la fase de forma importante. La opción nueva rota cada bin por la fase inversa de magnitud unitaria del filtro:

- conserva la atenuación de magnitud del paso alto, por lo que no reintroduce amplificación de graves;
- no cambia las características del modelo, las ganancias ni la latencia;
- se aplica solo durante la síntesis, después del filtro de pitch y de las ganancias.

## Prueba externa final2

La partición `final2` fue externa y disjunta de la validación: 39 lectores `dev-clean` de LibriSpeech y 117 grabaciones ESC-10 no usadas en la partición anterior. Se congelaron binarios, pesos, fuentes, locutores y hashes antes de decodificar audio y se evaluó una sola vez. Por tanto, `final2` ya no debe usarse para seleccionar o calibrar futuros diseños.

Resultados de 72 mezclas, seis voces limpias y seis ruidos. CPU medida en validación, un hilo, en ms por salto de 10 ms:

| Sistema | SI-SDR media / mediana | SNR | Limpia SNR | CPU p50 / p99 | Retardo |
|---|---:|---:|---:|---:|---:|
| `best` | 9,43 / 10,59 dB | 10,10 dB | 20,97 dB | 0,050 / 0,073 ms | 10 ms |
| `best` + fase | **10,76 / 11,68 dB** | **11,38 dB** | **32,40 dB** | 0,051 / 0,074 ms | 10 ms |
| Inworld realtime | 16,64 / 16,97 dB | 16,86 dB | 43,21 dB | no comparable | 62,67 ms declarados |
| Inworld offline | 18,20 / 18,52 dB | 18,30 dB | 41,86 dB | no comparable | offline |

La ganancia pareada de la compensación frente a `best` fue **+1,33 dB SI-SDR** (IC 95 %: 1,03 a 1,64; 10 000 remuestreos agrupados por locutor) y **+1,27 dB SNR** (IC 95 %: 0,98 a 1,58). Ganó en 71 de 72 mezclas, empató en una y no perdió ninguna. La peor diferencia frente a `best` fue solo −0,008 dB.

No obstante, quedó **5,88 dB por debajo de Voice Isolator realtime** y **7,44 dB por debajo de Voice Isolator offline** en SI-SDR medio. La mejora corrige distorsión de fase; apenas reduce el ruido residual: las pausas pasaron de −60,34 a −60,36 dBFS y el ruido sin voz de −55,78 a −55,79 dBFS.

## Validación histórica Xiph

En la validación usada para desarrollo, la misma opción subió de 12,78 a 15,56 dB SI-SDR y de 13,15 a 15,84 dB SNR. La mejora mayor que en `final2` muestra que el efecto depende del corpus; por eso la decisión se apoya en la prueba externa ya congelada y no solo en validación.

## Limitaciones

- Las métricas son de forma de onda (SI-SDR/SNR); no sustituyen una escucha perceptual.
- El corpus contiene lectura inglesa con ruido aditivo, sin reverberación real, conversaciones ni dos hablantes simultáneos.
- La voz base está limitada aproximadamente a 8 kHz antes de remuestrear a 48 kHz.
- La compensación se implementa bin a bin dentro de la ventana STFT; aunque las pruebas no muestran salidas inválidas ni coste relevante, la opción queda marcada como experimental.
- El backend DeepFilterNet3 explorado no forma parte de este cambio: acercó más la calidad a Voice Isolator, pero costó entre ~18× y ~75× más CPU y requiere modelos externos mucho mayores.

## Uso

```bash
cargo run --release --bin nnnoiseless -- \
  --preset best --phase-compensation entrada.wav salida.wav
```

API:

```rust
use nnnoiseless::DenoiseParams;

let params = DenoiseParams::default().phase_compensation(true);
```
