import { invoke } from "@tauri-apps/api/core";
import type { AppInfo, PingReply, Preferences } from "./types";

/**
 * Single gateway between the webview and the Rust side. Every business module
 * should add its typed methods here rather than calling `invoke` directly.
 * In a plain browser (no Tauri runtime) the same API is backed by an in-memory
 * mock, so `pnpm dev` / `dist/index.html` can be previewed without the shell.
 */
export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

let previewPreferences: Preferences = {
  theme: "light",
  sidebar_collapsed: false,
};
let previewSequence = 0;

const previewInfo: AppInfo = {
  name: "Laystock",
  version: "0.1.0-preview",
  identifier: "com.laystock.desktop",
  platform: "browser",
  arch: "preview",
  build_profile: "preview",
};

export const ipc = {
  appInfo(): Promise<AppInfo> {
    return isTauri()
      ? invoke<AppInfo>("app_info")
      : Promise.resolve(previewInfo);
  },

  ping(payload: string): Promise<PingReply> {
    if (!isTauri()) {
      previewSequence += 1;
      return Promise.resolve({
        echo: payload,
        server_time_ms: Date.now(),
        sequence: previewSequence,
      });
    }
    return invoke<PingReply>("ping", { payload });
  },

  getPreferences(): Promise<Preferences> {
    return isTauri()
      ? invoke<Preferences>("get_preferences")
      : Promise.resolve({ ...previewPreferences });
  },

  setPreferences(preferences: Preferences): Promise<Preferences> {
    if (!isTauri()) {
      previewPreferences = { ...preferences };
      return Promise.resolve({ ...previewPreferences });
    }
    return invoke<Preferences>("set_preferences", { preferences });
  },

  log(
    level: "info" | "warn" | "error" | "debug",
    message: string,
  ): Promise<void> {
    if (!isTauri()) {
      console.info(`[preview:${level}] ${message}`);
      return Promise.resolve();
    }
    return invoke<void>("log_message", { level, message });
  },
};
