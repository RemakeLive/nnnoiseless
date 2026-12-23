//! The model catalog: which models exist, where their files are and what runs them.

use crate::{
    rnnoise::{self, RnnoiseStream},
    stream,
};
use gui_core::{Audio, DenoiseStream, Denoiser, Error, Model, ModelId, Progress, Settings};
use nnnoiseless::{engine::Engine, FastEnhancer, FastEnhancerPreset, RnnModel};
use std::path::{Path, PathBuf};

/// The published large export, MIT licensed.
static LARGE: &[u8] = include_bytes!("../../../../web/public/models/large.onnx");

const LARGE_ID: &str = "large";
const ORIGINAL_ID: &str = "rnnoise";

#[derive(Clone, Copy)]
enum Runtime {
    /// Weights compiled into the library.
    Original,
    /// An RNNoise weights file.
    Rnnoise(&'static str),
    /// The built-in engine for the large graph.
    Engine,
    /// ONNX Runtime, loaded at run time.
    Onnx(FastEnhancerPreset),
}

struct Entry {
    id: &'static str,
    name: &'static str,
    summary: &'static str,
    runtime: Runtime,
}

const fn entry(
    id: &'static str,
    name: &'static str,
    summary: &'static str,
    runtime: Runtime,
) -> Entry {
    Entry {
        id,
        name,
        summary,
        runtime,
    }
}

const CATALOG: [Entry; 10] = [
    entry(
        LARGE_ID,
        "FastEnhancer large",
        "Best for noisy speech and room echo",
        Runtime::Engine,
    ),
    entry(
        ORIGINAL_ID,
        "RNNoise original",
        "Very light, with every control available",
        Runtime::Original,
    ),
    entry(
        "fast",
        "RNNoise fast",
        "The lightest RNNoise",
        Runtime::Rnnoise("variant-small.rnn"),
    ),
    entry(
        "balanced",
        "RNNoise balanced",
        "A compromise between fast and best",
        Runtime::Rnnoise("candidate-balanced.rnn"),
    ),
    entry(
        "best",
        "RNNoise best",
        "The most accurate RNNoise",
        Runtime::Rnnoise("variant-large.rnn"),
    ),
    entry(
        "nano",
        "FastEnhancer nano",
        "The lightest FastEnhancer",
        Runtime::Onnx(FastEnhancerPreset::Nano),
    ),
    entry(
        "base",
        "FastEnhancer base",
        "More faithful than nano, lighter than mini",
        Runtime::Onnx(FastEnhancerPreset::Base),
    ),
    entry(
        "mini",
        "FastEnhancer mini",
        "Best at preserving clean speech",
        Runtime::Onnx(FastEnhancerPreset::Mini),
    ),
    entry(
        "rb50",
        "FastEnhancer rb50",
        "Research model",
        Runtime::Onnx(FastEnhancerPreset::Rb50),
    ),
    entry(
        "rc05",
        "FastEnhancer rc05",
        "Research model",
        Runtime::Onnx(FastEnhancerPreset::Rc05),
    ),
];

/// Every model `nnnoiseless` can run.
///
/// Only the original RNNoise and the large model are part of the program. The others are
/// read from the given directories.
pub struct Models {
    directories: Vec<PathBuf>,
}

fn beside_program(name: &str) -> Option<PathBuf> {
    Some(std::env::current_exe().ok()?.parent()?.join(name))
}

/// Linux distributions can install shared libraries in architecture-specific
/// directories rather than directly in /usr/lib.
fn system_library_dirs(os: &str, arch: &str) -> Vec<PathBuf> {
    let mut dirs = Vec::new();
    if os == "linux" {
        let multiarch = match arch {
            "x86_64" => Some("x86_64-linux-gnu"),
            "aarch64" => Some("aarch64-linux-gnu"),
            "x86" => Some("i386-linux-gnu"),
            "riscv64" => Some("riscv64-linux-gnu"),
            _ => None,
        };
        if let Some(triplet) = multiarch {
            dirs.push(Path::new("/usr/lib").join(triplet));
            dirs.push(Path::new("/usr/local/lib").join(triplet));
        }
        if matches!(
            arch,
            "x86_64" | "aarch64" | "riscv64" | "powerpc64" | "s390x"
        ) {
            dirs.push(PathBuf::from("/usr/lib64"));
            dirs.push(PathBuf::from("/usr/local/lib64"));
        }
    }
    if os != "windows" {
        dirs.extend(["/usr/lib", "/usr/local/lib"].map(PathBuf::from));
    }
    if os == "macos" {
        dirs.push(PathBuf::from("/opt/homebrew/lib"));
    }
    dirs
}

fn installed_runtime(
    name: &str,
    beside: Option<PathBuf>,
    system_dirs: impl IntoIterator<Item = PathBuf>,
) -> Option<PathBuf> {
    beside
        .into_iter()
        .chain(system_dirs.into_iter().map(|dir| dir.join(name)))
        .find(|p| p.is_file())
}

/// Points `ORT_DYLIB_PATH` at an installed ONNX Runtime unless it is already set.
///
/// Call it at the start of `main`, before any thread exists.
pub fn find_onnx_runtime() {
    const VARIABLE: &str = "ORT_DYLIB_PATH";
    if std::env::var_os(VARIABLE).is_some_and(|v| !v.is_empty()) {
        return;
    }
    let name = format!(
        "{}onnxruntime{}",
        std::env::consts::DLL_PREFIX,
        std::env::consts::DLL_SUFFIX
    );
    let found = installed_runtime(
        &name,
        beside_program(&name),
        system_library_dirs(std::env::consts::OS, std::env::consts::ARCH),
    );
    if let Some(path) = found {
        std::env::set_var(VARIABLE, path);
    }
}

fn onnx_runtime_missing() -> Option<String> {
    let found = std::env::var_os("ORT_DYLIB_PATH").is_some_and(|p| Path::new(&p).is_file());
    (!found).then(|| "This model needs ONNX Runtime 1.24 or later. See gui/README.md.".into())
}

pub(crate) fn invalid(error: impl std::fmt::Display) -> Error {
    Error::Invalid(error.to_string())
}

impl Models {
    /// Looks in `NNNOISELESS_MODELS`, in `models` next to the program and, when run from a
    /// checkout, in the repository.
    pub fn discover() -> Self {
        let repository = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
        let directories = std::env::var_os("NNNOISELESS_MODELS")
            .map(PathBuf::from)
            .into_iter()
            .chain(beside_program("models"))
            .chain([
                repository.join("training"),
                repository.join("web/public/models"),
            ])
            .collect();
        Self { directories }
    }

    fn find(&self, file: &str) -> Result<PathBuf, Error> {
        self.directories
            .iter()
            .map(|d| d.join(file))
            .find(|p| p.is_file())
            .ok_or_else(|| Error::Io(format!("{file} was not found. See gui/README.md.")))
    }

    fn model(&self, entry: &Entry) -> Model {
        let missing = |file: &str| self.find(file).err().map(|e| e.to_string());
        Model {
            id: ModelId::BuiltIn(entry.id),
            name: entry.name.into(),
            summary: entry.summary.into(),
            tunable: matches!(entry.runtime, Runtime::Original | Runtime::Rnnoise(_)),
            unavailable: match entry.runtime {
                Runtime::Original | Runtime::Engine => None,
                Runtime::Rnnoise(file) => missing(file),
                Runtime::Onnx(preset) => {
                    onnx_runtime_missing().or_else(|| missing(&format!("{}.onnx", preset.name())))
                }
            },
        }
    }

    /// The weights if this is an RNNoise model.
    fn rnnoise(&self, id: &ModelId) -> Result<Option<RnnModel>, Error> {
        let path = match id {
            ModelId::File(path) => path.clone(),
            ModelId::BuiltIn(id) => match runtime(id)? {
                Runtime::Original => return Ok(Some(RnnModel::default())),
                Runtime::Rnnoise(file) => self.find(file)?,
                Runtime::Engine | Runtime::Onnx(_) => return Ok(None),
            },
        };
        read_rnnoise(&path).map(Some)
    }
}

fn runtime(id: &str) -> Result<Runtime, Error> {
    CATALOG
        .iter()
        .find(|e| e.id == id)
        .map(|e| e.runtime)
        .ok_or_else(|| Error::Invalid(format!("Unknown model {id}")))
}

fn read_rnnoise(path: &Path) -> Result<RnnModel, Error> {
    let bytes = std::fs::read(path).map_err(|e| Error::Io(format!("{}: {e}", path.display())))?;
    RnnModel::from_bytes(&bytes)
        .ok_or_else(|| Error::Invalid(format!("{} is not an RNNoise model", path.display())))
}

impl Denoiser for Models {
    fn models(&self) -> Vec<Model> {
        CATALOG.iter().map(|e| self.model(e)).collect()
    }

    fn inspect(&self, path: &Path) -> Result<Model, Error> {
        read_rnnoise(path)?;
        let name = path.file_name().unwrap_or_default().to_string_lossy();
        Ok(Model {
            id: ModelId::File(path.to_owned()),
            name: name.into_owned(),
            summary: "Your own RNNoise model".into(),
            tunable: true,
            unavailable: None,
        })
    }

    fn denoise(
        &self,
        audio: &Audio,
        settings: &Settings,
        progress: Progress<'_>,
    ) -> Result<Audio, Error> {
        match self.rnnoise(&settings.model)? {
            Some(model) => rnnoise::denoise(&model, audio, settings, progress),
            None => stream::denoise(&mut || self.open(settings), audio, progress),
        }
    }

    fn open(&self, settings: &Settings) -> Result<Box<dyn DenoiseStream>, Error> {
        if let Some(model) = self.rnnoise(&settings.model)? {
            return Ok(Box::new(RnnoiseStream::new(model, settings)));
        }
        let ModelId::BuiltIn(id) = &settings.model else {
            unreachable!("model files are always RNNoise")
        };
        let model = settings.model.clone();
        Ok(match runtime(id)? {
            Runtime::Onnx(preset) => {
                let path = self.find(&format!("{}.onnx", preset.name()))?;
                let inner = FastEnhancer::from_path(preset, path).map_err(invalid)?;
                Box::new(stream::Fixed { inner, model })
            }
            _ => Box::new(stream::Fixed {
                inner: Engine::from_bytes_verified(LARGE).map_err(invalid)?,
                model,
            }),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use gui_core::{Param, STREAM_RATE};
    use std::ops::ControlFlow;

    fn voice() -> Vec<f32> {
        let mut seed = 1u32;
        (0..48_123)
            .map(|i| {
                seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
                let noise = (seed >> 16) as f32 / 32_768.0 - 1.0;
                let t = i as f32 / 48_000.0;
                let tone: f32 = (1..8)
                    .map(|h| (t * 900.0 * h as f32).sin() / h as f32)
                    .sum();
                0.1 * tone * (t * 9.0).sin().max(0.0) + 0.05 * noise
            })
            .collect()
    }

    fn settings(id: ModelId) -> Settings {
        let mut s = Settings::new(id);
        s.set(Param::Lookahead, 2.0);
        s
    }

    /// Every model that can run here gives the same result live and from a file, sample
    /// by sample. This also proves that both paths compensate the latency correctly.
    #[test]
    fn live_and_file_processing_agree_for_every_model() {
        let models = Models::discover();
        let input = voice();
        let audio = Audio::new(STREAM_RATE, vec![input.clone()]).unwrap();
        for model in models.models() {
            if let Some(reason) = model.unavailable {
                eprintln!("skipped {}: {reason}", model.name);
                continue;
            }
            let settings = settings(model.id);
            let mut go = |_| ControlFlow::Continue(());
            let file = models.denoise(&audio, &settings, &mut go).unwrap();
            let mut stream = models.open(&settings).unwrap();
            let mut live = Vec::new();
            for block in input.chunks(441) {
                stream.process(block, &mut live).unwrap();
            }
            assert!(input.len() - live.len() <= stream.latency_samples() + 512);
            stream.finish(&mut live).unwrap();
            assert!(file.channels()[0] == live, "{}", model.name);
            assert_ne!(live, input, "{}", model.name);
            eprintln!("checked {}", model.name);
        }
    }

    #[test]
    fn runtime_discovery_includes_native_linux_multiarch_directories() {
        for (arch, triplet) in [
            ("x86_64", "x86_64-linux-gnu"),
            ("aarch64", "aarch64-linux-gnu"),
            ("x86", "i386-linux-gnu"),
        ] {
            let dirs = system_library_dirs("linux", arch);
            assert!(dirs.contains(&Path::new("/usr/lib").join(triplet)));
            assert!(dirs.contains(&PathBuf::from("/usr/lib")));
        }
        assert!(!system_library_dirs("macos", "aarch64")
            .contains(&PathBuf::from("/usr/lib/aarch64-linux-gnu")));
        assert!(system_library_dirs("windows", "x86_64").is_empty());
    }

    #[test]
    fn runtime_discovery_prefers_bundled_then_system_library() {
        let temp = tempfile::tempdir().unwrap();
        let name = "libonnxruntime.so";
        let beside = temp.path().join(name);
        let system = temp.path().join("usr/lib/x86_64-linux-gnu");
        std::fs::create_dir_all(&system).unwrap();
        let installed = system.join(name);
        assert_eq!(
            installed_runtime(name, Some(beside.clone()), [system.clone()]),
            None
        );
        std::fs::write(&installed, []).unwrap();
        assert_eq!(
            installed_runtime(name, Some(beside.clone()), [system.clone()]),
            Some(installed)
        );
        std::fs::write(&beside, []).unwrap();
        assert_eq!(
            installed_runtime(name, Some(beside.clone()), [system]),
            Some(beside)
        );
    }

    #[test]
    fn files_that_are_not_models_are_rejected() {
        let path = Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
        assert!(Models::discover().inspect(&path).is_err());
    }

    #[test]
    fn missing_files_make_a_model_unavailable() {
        let models = Models {
            directories: vec![],
        };
        let models = models.models();
        assert!(models.iter().any(|m| m.unavailable.is_some()));
        assert!(models[0].unavailable.is_none());
    }
}
