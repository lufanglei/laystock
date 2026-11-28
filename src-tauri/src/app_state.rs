use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;

/// Persisted UI preferences. Field names intentionally match the TypeScript
/// types in `src/lib/types.ts` (no rename_all) to keep the IPC contract 1:1.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct Preferences {
    pub theme: String,
    pub sidebar_collapsed: bool,
}

impl Default for Preferences {
    fn default() -> Self {
        Self {
            theme: "light".to_string(),
            sidebar_collapsed: false,
        }
    }
}

impl Preferences {
    pub fn normalized(mut self) -> Self {
        if !matches!(self.theme.as_str(), "light" | "dark" | "system") {
            self.theme = "light".to_string();
        }
        self
    }
}

/// Process-wide shared state. Long-lived resources (connections, subscriptions,
/// caches) for future business modules belong here.
pub struct AppState {
    pub preferences: Mutex<Preferences>,
    ping_sequence: AtomicU64,
}

impl AppState {
    pub fn new(preferences: Preferences) -> Self {
        Self {
            preferences: Mutex::new(preferences),
            ping_sequence: AtomicU64::new(0),
        }
    }

    pub fn preferences(&self) -> Preferences {
        self.preferences
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
            .clone()
    }

    pub fn set_preferences(&self, preferences: Preferences) {
        *self
            .preferences
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner()) = preferences;
    }

    pub fn next_sequence(&self) -> u64 {
        self.ping_sequence.fetch_add(1, Ordering::SeqCst) + 1
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn falls_back_to_light_for_unknown_theme() {
        let prefs = Preferences {
            theme: "neon".into(),
            sidebar_collapsed: true,
        }
        .normalized();
        assert_eq!(prefs.theme, "light");
        assert!(prefs.sidebar_collapsed);
    }

    #[test]
    fn ping_sequence_is_monotonic() {
        let state = AppState::new(Preferences::default());
        assert_eq!(state.next_sequence(), 1);
        assert_eq!(state.next_sequence(), 2);
    }
}
