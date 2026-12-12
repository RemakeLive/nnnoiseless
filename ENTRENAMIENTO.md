# ¿Conviene reentrenar el modelo?

> Este análisis precede al ajuste en GPU. Consulta los [resultados y comandos del entrenamiento real](ENTRENAMIENTO-RESULTADOS.md).

**Por ahora, conservaría los pesos distribuidos.** La [comparativa de CPU y paridad](COMPARATIVA.md) mide el coste de ejecutar el mismo modelo. La igualdad del PCM en el ensayo acredita que se ha conservado la salida en ese caso. Para demostrar una mejora de calidad hacen falta grabaciones independientes de voz y ruido.

En esta sesión no se entrenó ningún candidato. El repositorio contiene el motor, pesos cuantizados y pruebas sintéticas, sin un corpus real emparejado ni un entrenador. En la máquina se ven 8 procesadores lógicos, 32 GiB de RAM y unos 84 GiB libres al inicio. Windows solo mostró un adaptador de pantalla virtual. No encontré `nvidia-smi`, PyTorch, TensorFlow, Keras ni h5py instalados. Sería posible experimentar en CPU, pero ajustar una red a los armónicos del banco y evaluarla con señales parecidas daría una estimación sesgada.

## Compatibilidad que hay que resolver primero

La [receta actual de Xiph](https://github.com/xiph/rnnoise/blob/main/README) genera mezclas mediante `dump_features`, entrena con `train_rnnoise.py` y exporta pesos cuantizados para C. Recomienda al menos 10 000 secuencias, preferiblemente 200 000 o más, y unas 75 000 actualizaciones. Es una referencia de escala para **su** arquitectura. Su [modelo PyTorch](https://github.com/xiph/rnnoise/blob/main/torch/rnnoise/rnnoise.py) usa por defecto 65 entradas, dos convoluciones, tres GRU de 256 unidades y 32 ganancias. Un archivo `.pth` o `weights_blob.bin` de esa versión es incompatible con el lector local.

Para mantener esta API y el coste de inferencia, partiría del [entrenador histórico v0.1](https://github.com/xiph/rnnoise/blob/v0.1/training/rnn_train.py) y reproduciría exactamente [la inferencia Rust](src/rnn.rs). Al leer las cabeceras de `src/weights.rnn` encontré estas capas.

| Capa | Entradas | Salidas | Activación |
|---|---:|---:|---|
| Densa inicial | 42 | 24 | tanh |
| GRU de voz | 24 | 24 | ReLU |
| GRU de ruido | 90 | 48 | ReLU |
| GRU de supresión | 114 | 96 | ReLU |
| Ganancias | 96 | 22 | sigmoide |
| Actividad de voz | 24 | 1 | sigmoide |

El guion histórico usa tanh en dos de las GRU. Hay que ajustar esas activaciones, respetar las concatenaciones de entradas y aplicar el reinicio al estado **antes** de la multiplicación recurrente del candidato. Las puertas de actualización y reinicio usan sigmoide. Conviene comprobar primero que el entrenador reproduce las predicciones de los pesos actuales, teniendo en cuenta las aproximaciones numéricas de Rust.

## Plan de trabajo

1. **Separar los datos antes de mezclar.** Obtener voz limpia multilingüe, ruidos continuos y transitorios del [catálogo de Xiph](https://media.xiph.org/rnnoise/data/) y grabaciones representativas de los micrófonos de destino. Revisar licencias y registrar procedencia. Reservar hablantes, habitaciones y grabaciones de ruido completos para validación y prueba. Convertir a PCM mono de 16 bits a 48 kHz. Cien horas ocupan unos 34,6 GB por pista sin comprimir. Prever almacenamiento para varias pistas, características y puntos de control.
2. **Generar ejemplos reproducibles.** Mezclar a distintos niveles de señal y ruido, incluir pausas, voz limpia, solo ruido y respuestas impulsionales de salas. Conservar referencias limpias alineadas. Extraer las 42 características cada 480 muestras con [DenoiseFeatures](src/features.rs). Derivar las 22 ganancias objetivo de las energías por banda de voz y mezcla, enmascarar bandas sin señal fiable y etiquetar la actividad vocal. Verificar escalas y alineación en clips cortos.
3. **Entrenar en secuencias.** Usar una GPU con un entorno de aprendizaje compatible, fijar versiones y semillas, comparar ajuste desde los pesos actuales frente a entrenamiento desde cero y elegir el punto de control por validación. Empezar con pérdidas de ganancias y actividad vocal de la receta histórica. Simular la cuantización durante el ajuste final.
4. **Exportar por separado.** Adaptar el [exportador histórico](https://github.com/xiph/rnnoise/blob/v0.1/training/dump_rnn.py) al formato local v1 o v2, con pesos y sesgos en `i8` de escala 1/256 y orden de puertas actualización, reinicio y candidato. Verificar la lectura con `RnnModel::from_bytes` y comparar ganancias y actividad de voz trama a trama. Ejecutar `nnnoiseless --model candidato.rnn mezcla.wav salida.wav` y repetir sin `--model` para el control.
5. **Decidir con datos reservados.** Medir cambios emparejados en SI-SDR y SNR segmental, ruido residual durante pausas, pérdida de voz y errores de detección. Compensar la latencia si se usa la API de flujo. Informar intervalos por hablante y tipo de ruido, y hacer escuchas ciegas para detectar distorsión. Repetir [las pruebas sintéticas](tests/quality.rs) y los bancos de CPU con el candidato cuantizado. Solo propondría sustituir los pesos si la mejora se sostiene en habla real sin degradaciones relevantes de voz, latencia o coste.

## Plazo estimado

Como presupuesto inicial con datos accesibles y una GPU dedicada, reservaría de 2 a 5 días de ingeniería para adaptar el entrenador y verificar la exportación, de 1 a 3 días para preparar los datos y de 1 a 2 días para evaluación y escuchas. El entrenamiento depende del rendimiento medido. Por ejemplo, 75 000 actualizaciones a 1–5 pasos/s ocuparían entre 20 h 50 min y 4 h 10 min por corrida. Es un cálculo condicional, sin medición de GPU en esta máquina. Cronometraría primero 1000 pasos con el lote y la longitud de secuencia elegidos. Con varias corridas y ajustes, planificaría una o dos semanas, más el tiempo de obtención de datos si hiciera falta.
