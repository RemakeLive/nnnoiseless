//! The saved preset candidates should remain deployable without any local training data.
use nnnoiseless::RnnModel;

#[test]
fn trained_model_roundtrips_as_v2() {
    let data = include_bytes!("../src/presets/candidate.rnn");
    assert_eq!(&data[..8], b"NNNM\x02\x00\x06\x00");
    let model = RnnModel::from_bytes(data).expect("trained v2 model should load");
    assert_eq!(model.to_bytes(), data.as_slice());
}

#[test]
fn balanced_model_roundtrips_as_v2() {
    let data = include_bytes!("../src/presets/candidate-balanced.rnn");
    assert_eq!(&data[..8], b"NNNM\x02\x00\x06\x00");
    let model = RnnModel::from_bytes(data).expect("balanced v2 model should load");
    assert_eq!(model.to_bytes(), data.as_slice());
}

#[test]
fn resized_models_roundtrip_and_process_audio() {
    use nnnoiseless::{DenoiseState, FRAME_SIZE};
    for (data, width) in [
        (
            include_bytes!("../src/presets/variant-small.rnn").as_slice(),
            48,
        ),
        (
            include_bytes!("../src/presets/variant-large.rnn").as_slice(),
            160,
        ),
    ] {
        let model = RnnModel::from_bytes(data).unwrap();
        assert_eq!(model.to_bytes(), data);
        // Last two dense layers have 22 and 1 outputs respectively.
        let offset = data.len() - (10 + 22 * (width + 1)) - (10 + 24 + 1);
        assert_eq!(&data[offset..offset + 2], &[0, 1]);
        assert_eq!(&data[offset + 2..offset + 6], &(width as u32).to_le_bytes());
        let mut state = DenoiseState::from_model(model);
        let input = std::array::from_fn::<_, FRAME_SIZE, _>(|i| (i as f32 * 0.05).sin() * 3000.);
        let mut output = [0.; FRAME_SIZE];
        for _ in 0..10 {
            let vad = state.process_frame(&mut output, &input);
            assert!((0.0..=1.0).contains(&vad));
            assert!(output.iter().all(|x| x.is_finite()));
        }
    }
}
