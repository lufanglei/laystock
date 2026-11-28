use crate::app_state::Preferences;
use crate::error::{AppError, AppResult};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const PREFERENCES_FILE: &str = "preferences.json";

pub fn preferences_path(app: &AppHandle) -> AppResult<PathBuf> {
    Ok(app.path().app_config_dir()?.join(PREFERENCES_FILE))
}

/// Reads preferences from disk. Missing or malformed files fall back to
/// defaults so the shell always starts.
pub fn load(app: &AppHandle) -> Preferences {
    let Ok(path) = preferences_path(app) else {
        return Preferences::default();
    };
    let Ok(raw) = std::fs::read_to_string(path) else {
        return Preferences::default();
    };
    serde_json::from_str::<Preferences>(&raw)
        .unwrap_or_default()
        .normalized()
}

pub fn save(app: &AppHandle, preferences: &Preferences) -> AppResult<()> {
    let path = preferences_path(app)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }
    let raw = serde_json::to_string_pretty(preferences)
        .map_err(|err| AppError::Invalid(err.to_string()))?;
    std::fs::write(path, raw)?;
    Ok(())
}
