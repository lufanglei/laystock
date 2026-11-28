mod app_state;
mod commands;
mod config;
mod error;
mod menu;

use tauri::{Emitter, Manager};

/// Application assembly point: plugins, shared state, native menu, IPC
/// command table and startup event. New business modules plug in here.
pub fn run() {
    tauri::Builder::default()
        // Single instance: a second launch focuses the existing main window.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_focus();
            }
        }))
        // Native window geometry persistence.
        .plugin(tauri_plugin_window_state::Builder::default().build())
        // Structured logging for both Rust and the frontend `log_message` command.
        .plugin(
            tauri_plugin_log::Builder::default()
                .level(log::LevelFilter::Info)
                .build(),
        )
        .setup(|app| {
            let handle = app.handle().clone();

            let preferences = config::load(&handle);
            app.manage(app_state::AppState::new(preferences));

            app.set_menu(menu::build(&handle)?)?;

            // Broadcast readiness after the webview has had time to subscribe.
            let emitter = handle.clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(600));
                let _ = emitter.emit(
                    "app://ready",
                    commands::ReadyEvent {
                        version: env!("CARGO_PKG_VERSION").to_string(),
                        started_at_ms: commands::now_ms(),
                    },
                );
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::app_info,
            commands::ping,
            commands::get_preferences,
            commands::set_preferences,
            commands::log_message
        ])
        .run(tauri::generate_context!())
        .expect("failed to start Laystock");
}
