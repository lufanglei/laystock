import { listen } from "@tauri-apps/api/event";
import { isTauri } from "./ipc";
import type { ReadyEvent } from "./types";

/** Subscribe to native -> webview events. Returns an unsubscribe function. */
export function onAppReady(
  handler: (event: ReadyEvent) => void,
): Promise<() => void> {
  if (!isTauri()) {
    const timer = window.setTimeout(
      () =>
        handler({
          version: "0.1.0-preview",
          started_at_ms: Date.now(),
        }),
      400,
    );
    return Promise.resolve(() => window.clearTimeout(timer));
  }
  return listen<ReadyEvent>("app://ready", (event) => handler(event.payload));
}
