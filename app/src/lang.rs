use std::sync::OnceLock;

static ENGLISH: OnceLock<bool> = OnceLock::new();

pub fn init(english: bool) {
    let _ = ENGLISH.set(english);
}

pub fn tr(key: &'static str) -> &'static str {
    let (es, en) = match key {
        "title" => ("Micrófono limpio", "Denoised Microphone"),
        "general" => ("General", "General"),
        "devices" => ("Dispositivos", "Devices"),
        "settings" => ("Ajustes", "Settings"),
        "mic" => ("Micrófono", "Microphone"),
        "sink" => ("Salida", "Output"),
        "default" => ("Predeterminado del sistema", "System default"),
        "off" => ("Apagado", "Off"),
        "model" => ("Modelo IA", "AI model"),
        "start" => ("Iniciar", "Start"),
        "stop" => ("Detener", "Stop"),
        "enabled" => ("Activo", "Enabled"),
        "name" => ("Nombre", "Name"),
        "kind" => ("Tipo", "Type"),
        "monitor" => ("Escuchar en", "Monitor on"),
        "apply" => (
            "Los cambios se aplican al iniciar el audio.",
            "Changes apply when you start audio.",
        ),
        "language" => ("Idioma", "Language"),
        "languages" => ("Español|English", "Español|English"),
        "restart" => (
            "Reinicia la aplicación para cambiar el idioma.",
            "Restart the app to change the language.",
        ),
        "show" => ("Mostrar", "Show"),
        "power" => ("Iniciar/Detener", "Start/Stop"),
        "quit" => ("Salir", "Quit"),
        "empty" => (
            "Activa al menos un dispositivo en Dispositivos.",
            "Enable at least one device on the Devices tab.",
        ),
        "no_input" => (
            "No hay micrófono disponible.",
            "No microphone is available.",
        ),
        "audio" => ("Error de audio", "Audio error"),
        "disconnect" => (
            "¿Se desconectó el dispositivo?",
            "Was the device disconnected?",
        ),
        "format" => ("Formato de audio no compatible", "Unsupported audio format"),
        "connect" => (
            "No se pudo conectar a PipeWire",
            "Could not connect to PipeWire",
        ),
        "stream" => ("Error de flujo de PipeWire", "PipeWire stream failed"),
        "disconnected" => ("PipeWire desconectado", "PipeWire disconnected"),
        "serialize" => (
            "No se pudo serializar el formato SPA",
            "SPA format serialization failed",
        ),
        "invalid" => ("Formato SPA no válido", "Invalid SPA format"),
        "tray" => ("Bandeja no disponible", "Tray unavailable"),
        "panic" => ("Falló el hilo de audio", "Audio thread panicked"),
        _ => return key,
    };
    if *ENGLISH.get().unwrap_or(&false) {
        en
    } else {
        es
    }
}
