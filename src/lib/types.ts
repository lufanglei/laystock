export type ThemeMode = "light" | "dark" | "system";

/** Mirrors `AppInfo` in src-tauri/src/commands.rs */
export interface AppInfo {
  name: string;
  version: string;
  identifier: string;
  platform: string;
  arch: string;
  build_profile: string;
}

/** Mirrors `PingReply` in src-tauri/src/commands.rs */
export interface PingReply {
  echo: string;
  server_time_ms: number;
  sequence: number;
}

/** Mirrors `Preferences` in src-tauri/src/app_state.rs */
export interface Preferences {
  theme: ThemeMode;
  sidebar_collapsed: boolean;
}

/** Mirrors `ReadyEvent` in src-tauri/src/commands.rs */
export interface ReadyEvent {
  version: string;
  started_at_ms: number;
}
