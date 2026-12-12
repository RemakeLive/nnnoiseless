//! The saved candidate should remain deployable without any local training data.
use nnnoiseless::RnnModel;

#[test]
fn trained_model_roundtrips_as_v2() {
    let data = include_bytes!("../training/candidate.rnn");
    assert_eq!(&data[..8], b"NNNM\x02\x00\x06\x00");
    let model = RnnModel::from_bytes(data).expect("trained v2 model should load");
    assert_eq!(model.to_bytes(), data.as_slice());
}

#[test]
fn balanced_model_roundtrips_as_v2() {
    let data = include_bytes!("../training/candidate-balanced.rnn");
    assert_eq!(&data[..8], b"NNNM\x02\x00\x06\x00");
    let model = RnnModel::from_bytes(data).expect("balanced v2 model should load");
    assert_eq!(model.to_bytes(), data.as_slice());
}
