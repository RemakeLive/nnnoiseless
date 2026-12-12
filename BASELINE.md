# Referencia de CPU y audio

Mediciones del 12 de diciembre de 2026 sobre `2a1ea16e1429d71b553f0b084cd6e14694d197d1`, antes de modificar el procesamiento. Windows Server 2022 Standard 10.0.20348, Intel Xeon Platinum 8559C, 8 núcleos y 8 procesadores lógicos visibles, 32 GiB de RAM. Una hebra de procesamiento por ejecución, SIMD detectado `avx2+fma`. Rust 1.100.1 (20ddd0171), LLVM 23.1.5, Cargo 1.100.1, `x86_64-pc-windows-msvc`, sin `RUSTFLAGS`, características predeterminadas.

## Reproducción desde la raíz

```powershell
cargo test --all-targets
cargo bench
cargo build --release
python benches/cli.py target/release/nnnoiseless.exe
cargo bench --manifest-path benches/criterion/Cargo.toml --target-dir target/measure --bench frames -- --save-baseline original
```

Para reproducir la referencia con los instrumentos incluidos, usar el primer commit de esta rama después del original. El código de la biblioteca, el ejecutable y el banco original son idénticos en ambos. En otros sistemas ajustar la extensión del ejecutable.

- `cargo test --all-targets` terminó con código 0. Pasaron 48 pruebas unitarias, 9 de calidad y 4 de regresión (61 en total, 0 fallos, 0 omitidas). También terminó el banco en modo de depuración. Los casos de Hush requieren una característica opcional. Los «ignored» de `cargo bench` corresponden a su modo de ejecución.
- `benches/denoise.rs` mide con `Instant`, sin Criterion. Procesa 2000 tramas de 10 ms y conserva el mejor tiempo de tres pasadas. La primera ejecución coincidió con el final del banco en depuración. Para comparar se repitió por separado, con la compilación ya hecha. Se conservan ambas salidas completas.
- El paquete de Criterion está aislado para que el árbol de dependencias del producto siga intacto. Mide una trama por iteración, con estado persistente, entrada cíclica y sin E/S ni inicialización en el bucle. La segunda serie incluye el filtro de entrada y la extracción de características. Se usan 50 muestras, 1 s de calentamiento y 4 s de medición por serie.
- Python 3.13.12 genera un WAV mono de 60 s a 48 kHz, PCM de 16 bits, con armónicos modulados y ruido determinista. El guion mide con `perf_counter_ns` desde el lanzamiento del proceso hasta su salida, incluida la E/S. Descarta una pasada y toma la mediana de nueve. Comprueba el formato, la longitud y la constancia del SHA-256 del PCM en las diez pasadas, fuera del cronómetro.

## CLI en modo release

```text
SHA-256 WAV de entrada: fc82202a5de2c939afd2389ebae5f9b97124c97683f0ca5d8a935984befc82e6
SHA-256 PCM de salida: ddeafbe63a79a2718239defb8cd289cdf4b1896625410c602766c228709cb6c1
Tiempos en ms (sin calentamiento): 252.796 254.748 282.243 257.302 253.169 253.932 253.807 262.006 261.398
Mediana en ms: 254.7481
```

## Salida completa de cargo bench en solitario

```text
    Finished `bench` profile [optimized] target(s) in 0.06s
     Running unittests src\lib.rs (target\release\build\nnnoiseless/4a86f2f10a8ca313\out\nnnoiseless-4a86f2f10a8ca313.exe)

running 48 tests
test denoise::tests::attenuation_limit_leaves_a_noise_floor ... ignored
test denoise::tests::default_params_match_the_plain_constructor ... ignored
test denoise::tests::disabling_the_pitch_filter_still_produces_sane_audio ... ignored
test denoise::tests::lookahead_delays_output_and_preserves_energy ... ignored
test denoise::tests::offline_helper_aligns_output_with_input ... ignored
test denoise::tests::pitch_interval_tracks_the_full_search ... ignored
test denoise::tests::reset_restores_a_reproducible_state ... ignored
test denoise::tests::state_is_send_and_sync ... ignored
test denoise::tests::vad_gating_suppresses_non_speech ... ignored
test features::tests::cached_cepstral_distances_match_a_full_recomputation ... ignored
test features::tests::history_window_matches_a_naive_shift ... ignored
test features::tests::reset_returns_to_the_initial_state ... ignored
test features::tests::unit_gain_round_trip_reconstructs_the_input ... ignored
test multi::tests::independent_mode_matches_a_plain_state ... ignored
test multi::tests::max_linking_makes_the_quiet_channel_follow_the_loud_one ... ignored
test multi::tests::mean_linking_sits_between_the_channels ... ignored
test multi::tests::mismatched_channel_count_panics - should panic ... ignored
test multi::tests::single_channel_is_unaffected_by_linking ... ignored
test params::tests::attenuation_limit_converts_decibels_to_a_linear_gain ... ignored
test params::tests::defaults_are_the_original_behaviour ... ignored
test params::tests::out_of_range_values_are_clamped ... ignored
test pitch::tests::last_reports_the_previous_result ... ignored
test pitch::tests::tracks_a_periodic_signal ... ignored
test pitch::tests::tracks_several_periods_without_octave_errors ... ignored
test pitch::tests::unvoiced_input_reports_low_gain ... ignored
test resample::tests::a_passband_tone_survives_downsampling ... ignored
test resample::tests::a_tone_survives_upsampling ... ignored
test resample::tests::channels_stay_separate ... ignored
test resample::tests::downsampling_rejects_content_above_the_new_nyquist ... ignored
test resample::tests::flush_is_idempotent ... ignored
test resample::tests::identity_ratio_is_reported_and_transparent ... ignored
test resample::tests::output_length_follows_the_ratio ... ignored
test resample::tests::ragged_input_panics - should panic ... ignored
test rnn::tests::builtin_model_has_the_expected_shape ... ignored
test rnn::tests::truncated_and_oversized_models_are_rejected ... ignored
test rnn::tests::v1_and_v2_models_infer_identically ... ignored
test rnn::tests::v2_header_can_describe_wide_layers ... ignored
test rnn::tests::v2_round_trip_preserves_weights ... ignored
test simd::tests::band_energies_are_non_negative ... ignored
test simd::tests::dispatched_kernels_agree_with_scalar ... ignored
test tests::band_tables_match_the_naive_computation ... ignored
test tests::borrowed_and_owned_model_apis_process_audio ... ignored
test tests::dasp_adapter_streams_one_warm_frame ... ignored
test tests::interp_band_gain_is_flat_for_constant_bands ... ignored
test tests::malformed_models_are_rejected ... ignored
test tests::model_and_constants_are_consistent ... ignored
test tests::non_silent_input_produces_finite_output ... ignored
test tests::silent_frames_are_finite_and_report_no_vad ... ignored

test result: ok. 0 passed; 0 failed; 48 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running unittests src\nnnoiseless.rs (target\release\build\nnnoiseless/9cfd87ffe9b996cd\out\nnnoiseless-9cfd87ffe9b996cd.exe)

running 0 tests

test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running benches\denoise.rs (target\release\build\nnnoiseless/7fa5fbb97c6fa412\out\denoise-7fa5fbb97c6fa412.exe)
nnnoiseless bench - 20s of audio, 2000 frames, kernels: avx2+fma

default                                64.0 ms      32.02 us/frame       312x realtime
pitch_interval(2)                      56.0 ms      27.99 us/frame       357x realtime
pitch_interval(3)                      51.7 ms      25.84 us/frame       387x realtime
no pitch filter                        63.3 ms      31.64 us/frame       316x realtime
lookahead(2)                           64.4 ms      32.19 us/frame       311x realtime
max_attenuation_db(12)                 63.4 ms      31.71 us/frame       315x realtime
stereo, independent                   127.6 ms      63.82 us/frame       157x realtime
stereo, max-linked                    127.6 ms      63.80 us/frame       157x realtime
resample 16000 -> 48000               186.5 ms      93.27 us/frame       107x realtime
resample 44100 -> 48000               188.5 ms      94.27 us/frame       106x realtime
```

## Primera ejecución de cargo bench

```text
   Compiling autocfg v1.5.1
   Compiling dasp_sample v0.11.0
   Compiling dasp_ring_buffer v0.11.0
   Compiling windows-link v0.2.1
   Compiling winapi v0.3.9
   Compiling strength_reduce v0.2.4
   Compiling hashbrown v0.12.3
   Compiling os_str_bytes v6.6.1
   Compiling windows-sys v0.61.2
   Compiling anyhow v1.0.104
   Compiling dasp_frame v0.11.0
   Compiling num-traits v0.2.19
   Compiling indexmap v1.9.3
   Compiling dasp_window v0.11.1
   Compiling clap_lex v0.2.4
   Compiling bitflags v1.3.2
   Compiling once_cell v1.21.4
   Compiling strsim v0.10.0
   Compiling dasp_peak v0.11.0
   Compiling dasp_rms v0.11.0
   Compiling dasp_interpolate v0.11.0
   Compiling dasp_envelope v0.11.0
   Compiling dasp_slice v0.11.0
   Compiling winapi-util v0.1.11
   Compiling dasp_signal v0.11.0
   Compiling textwrap v0.16.2
   Compiling termcolor v1.4.1
   Compiling dasp v0.11.0
   Compiling num-integer v0.1.46
   Compiling num-complex v0.4.6
   Compiling hound v3.5.1
   Compiling atty v0.2.14
   Compiling primal-check v0.3.4
   Compiling transpose v0.2.3
   Compiling clap v3.2.25
   Compiling rustfft v6.4.1
   Compiling realfft v3.5.0
   Compiling nnnoiseless v0.2.0 (C:\Users\Administrator\repos\nnnoiseless)
    Finished `bench` profile [optimized] target(s) in 39.19s
     Running unittests src\lib.rs (target\release\build\nnnoiseless/4a86f2f10a8ca313\out\nnnoiseless-4a86f2f10a8ca313.exe)

running 48 tests
test denoise::tests::attenuation_limit_leaves_a_noise_floor ... ignored
test denoise::tests::default_params_match_the_plain_constructor ... ignored
test denoise::tests::disabling_the_pitch_filter_still_produces_sane_audio ... ignored
test denoise::tests::lookahead_delays_output_and_preserves_energy ... ignored
test denoise::tests::offline_helper_aligns_output_with_input ... ignored
test denoise::tests::pitch_interval_tracks_the_full_search ... ignored
test denoise::tests::reset_restores_a_reproducible_state ... ignored
test denoise::tests::state_is_send_and_sync ... ignored
test denoise::tests::vad_gating_suppresses_non_speech ... ignored
test features::tests::cached_cepstral_distances_match_a_full_recomputation ... ignored
test features::tests::history_window_matches_a_naive_shift ... ignored
test features::tests::reset_returns_to_the_initial_state ... ignored
test features::tests::unit_gain_round_trip_reconstructs_the_input ... ignored
test multi::tests::independent_mode_matches_a_plain_state ... ignored
test multi::tests::max_linking_makes_the_quiet_channel_follow_the_loud_one ... ignored
test multi::tests::mean_linking_sits_between_the_channels ... ignored
test multi::tests::mismatched_channel_count_panics - should panic ... ignored
test multi::tests::single_channel_is_unaffected_by_linking ... ignored
test params::tests::attenuation_limit_converts_decibels_to_a_linear_gain ... ignored
test params::tests::defaults_are_the_original_behaviour ... ignored
test params::tests::out_of_range_values_are_clamped ... ignored
test pitch::tests::last_reports_the_previous_result ... ignored
test pitch::tests::tracks_a_periodic_signal ... ignored
test pitch::tests::tracks_several_periods_without_octave_errors ... ignored
test pitch::tests::unvoiced_input_reports_low_gain ... ignored
test resample::tests::a_passband_tone_survives_downsampling ... ignored
test resample::tests::a_tone_survives_upsampling ... ignored
test resample::tests::channels_stay_separate ... ignored
test resample::tests::downsampling_rejects_content_above_the_new_nyquist ... ignored
test resample::tests::flush_is_idempotent ... ignored
test resample::tests::identity_ratio_is_reported_and_transparent ... ignored
test resample::tests::output_length_follows_the_ratio ... ignored
test resample::tests::ragged_input_panics - should panic ... ignored
test rnn::tests::builtin_model_has_the_expected_shape ... ignored
test rnn::tests::truncated_and_oversized_models_are_rejected ... ignored
test rnn::tests::v1_and_v2_models_infer_identically ... ignored
test rnn::tests::v2_header_can_describe_wide_layers ... ignored
test rnn::tests::v2_round_trip_preserves_weights ... ignored
test simd::tests::band_energies_are_non_negative ... ignored
test simd::tests::dispatched_kernels_agree_with_scalar ... ignored
test tests::band_tables_match_the_naive_computation ... ignored
test tests::borrowed_and_owned_model_apis_process_audio ... ignored
test tests::dasp_adapter_streams_one_warm_frame ... ignored
test tests::interp_band_gain_is_flat_for_constant_bands ... ignored
test tests::malformed_models_are_rejected ... ignored
test tests::model_and_constants_are_consistent ... ignored
test tests::non_silent_input_produces_finite_output ... ignored
test tests::silent_frames_are_finite_and_report_no_vad ... ignored

test result: ok. 0 passed; 0 failed; 48 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running unittests src\nnnoiseless.rs (target\release\build\nnnoiseless/9cfd87ffe9b996cd\out\nnnoiseless-9cfd87ffe9b996cd.exe)

running 0 tests

test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running benches\denoise.rs (target\release\build\nnnoiseless/7fa5fbb97c6fa412\out\denoise-7fa5fbb97c6fa412.exe)
nnnoiseless bench - 20s of audio, 2000 frames, kernels: avx2+fma

default                                63.0 ms      31.50 us/frame       317x realtime
pitch_interval(2)                      54.7 ms      27.35 us/frame       366x realtime
pitch_interval(3)                      54.0 ms      27.00 us/frame       370x realtime
no pitch filter                        66.0 ms      32.98 us/frame       303x realtime
lookahead(2)                           62.4 ms      31.18 us/frame       321x realtime
max_attenuation_db(12)                 65.3 ms      32.64 us/frame       306x realtime
stereo, independent                   126.6 ms      63.30 us/frame       158x realtime
stereo, max-linked                    125.2 ms      62.58 us/frame       160x realtime
resample 16000 -> 48000               183.4 ms      91.68 us/frame       109x realtime
resample 44100 -> 48000               186.3 ms      93.15 us/frame       107x realtime
```

## Criterion 0.5.1

```text
Benchmarking mono/process_frame
Benchmarking mono/process_frame: Warming up for 1.0000 s
Benchmarking mono/process_frame: Collecting 50 samples in estimated 4.0292 s (126k iterations)
Benchmarking mono/process_frame: Analyzing
mono/process_frame      time:   [30.253 µs 30.668 µs 31.148 µs]
                        thrpt:  [32.105 Kelem/s 32.607 Kelem/s 33.054 Kelem/s]
Found 7 outliers among 50 measurements (14.00%)
  1 (2.00%) low mild
  3 (6.00%) high mild
  3 (6.00%) high severe
Benchmarking mono/features
Benchmarking mono/features: Warming up for 1.0000 s
Benchmarking mono/features: Collecting 50 samples in estimated 4.0072 s (273k iterations)
Benchmarking mono/features: Analyzing
mono/features           time:   [14.269 µs 14.418 µs 14.626 µs]
                        thrpt:  [68.369 Kelem/s 69.358 Kelem/s 70.082 Kelem/s]
Found 7 outliers among 50 measurements (14.00%)
  7 (14.00%) high severe
```
