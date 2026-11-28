use crate::app_state::{AppState, Preferences};
use crate::config;
use crate::error::{AppError, AppResult};
use serde::Serialize;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, State};

pub fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

#[derive(Debug, Clone, Serialize)]
pub struct AppInfo {
    pub name: String,
    pub version: String,
    pub identifier: String,
    pub platform: String,
    pub arch: String,
    pub build_profile: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct PingReply {
    pub echo: String,
    pub server_time_ms: u64,
    pub sequence: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ReadyEvent {
    pub version: String,
    pub started_at_ms: u64,
}

/// Runtime metadata used by the shell's self-check screen.
#[tauri::command]
pub fn app_info() -> AppInfo {
    AppInfo {
        name: "Laystock".into(),
        version: env!("CARGO_PKG_VERSION").into(),
        identifier: "com.laystock.desktop".into(),
        platform: std::env::consts::OS.into(),
        arch: std::env::consts::ARCH.into(),
        build_profile: if cfg!(debug_assertions) {
            "debug"
        } else {
            "release"
        }
        .into(),
    }
}

/// Minimal round-trip probe for the `invoke` channel.
#[tauri::command]
pub fn ping(payload: String, state: State<'_, AppState>) -> PingReply {
    PingReply {
        echo: payload,
        server_time_ms: now_ms(),
        sequence: state.next_sequence(),
    }
}

#[tauri::command]
pub fn get_preferences(state: State<'_, AppState>) -> Preferences {
    state.preferences()
}

/// Writes preferences to `app_config_dir/preferences.json` and updates the
/// in-process state atomically from the caller's point of view.
#[tauri::command]
pub fn set_preferences(
    app: AppHandle,
    preferences: Preferences,
    state: State<'_, AppState>,
) -> AppResult<Preferences> {
    let normalized = preferences.normalized();
    config::save(&app, &normalized)?;
    state.set_preferences(normalized.clone());
    Ok(normalized)
}

/// Lets the UI write into the native log pipeline (tauri-plugin-log).
#[tauri::command]
pub fn log_message(level: String, message: String) -> AppResult<()> {
    match level.as_str() {
        "info" => log::info!("[ui] {message}"),
        "warn" => log::warn!("[ui] {message}"),
        "error" => log::error!("[ui] {message}"),
        "debug" => log::debug!("[ui] {message}"),
        other => {
            return Err(AppError::Invalid(format!(
                "unknown log level: {other}"
            )))
        }
    }
    Ok(())
}
