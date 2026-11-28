import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { onAppReady } from "@/lib/events";
import { ipc, isTauri } from "@/lib/ipc";
import type {
  AppInfo,
  PingReply,
  Preferences,
  ReadyEvent,
  ThemeMode,
} from "@/lib/types";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const useAppStore = defineStore("app", () => {
  const appInfo = ref<AppInfo | null>(null);
  const preferences = ref<Preferences>({
    theme: "light",
    sidebar_collapsed: false,
  });
  const readyEvent = ref<ReadyEvent | null>(null);
  const pingReply = ref<PingReply | null>(null);
  const pingElapsed = ref<number | null>(null);
  const lastError = ref<string | null>(null);
  const booting = ref(true);

  let unlisten: (() => void) | null = null;

  const ipcMode = computed(() => (isTauri() ? "tauri" : "preview"));

  const resolvedTheme = computed<"light" | "dark">(() => {
    const mode = preferences.value.theme;
    if (mode === "system") {
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return mode;
  });

  function applyTheme(): void {
    document.documentElement.dataset.theme = resolvedTheme.value;
  }

  async function bootstrap(): Promise<void> {
    booting.value = true;
    try {
      const [info, prefs] = await Promise.all([
        ipc.appInfo(),
        ipc.getPreferences(),
      ]);
      appInfo.value = info;
      preferences.value = prefs;
      applyTheme();
      unlisten = await onAppReady((event) => {
        readyEvent.value = event;
      });
      await ipc.log("info", `Laystock shell bootstrapped (${ipcMode.value})`);
      lastError.value = null;
    } catch (error) {
      lastError.value = errorMessage(error);
    } finally {
      booting.value = false;
    }
  }

  async function runPing(): Promise<void> {
    try {
      const started = performance.now();
      pingReply.value = await ipc.ping("laystock-framework-check");
      pingElapsed.value = performance.now() - started;
      lastError.value = null;
    } catch (error) {
      lastError.value = errorMessage(error);
    }
  }

  async function updatePreferences(patch: Partial<Preferences>): Promise<void> {
    try {
      preferences.value = await ipc.setPreferences({
        ...preferences.value,
        ...patch,
      });
      applyTheme();
      lastError.value = null;
    } catch (error) {
      lastError.value = errorMessage(error);
    }
  }

  async function setTheme(theme: ThemeMode): Promise<void> {
    await updatePreferences({ theme });
  }

  async function toggleSidebar(): Promise<void> {
    await updatePreferences({
      sidebar_collapsed: !preferences.value.sidebar_collapsed,
    });
  }

  async function writeLog(message: string): Promise<void> {
    try {
      await ipc.log("info", message);
      lastError.value = null;
    } catch (error) {
      lastError.value = errorMessage(error);
    }
  }

  function dispose(): void {
    unlisten?.();
    unlisten = null;
  }

  return {
    appInfo,
    preferences,
    readyEvent,
    pingReply,
    pingElapsed,
    lastError,
    booting,
    ipcMode,
    resolvedTheme,
    bootstrap,
    runPing,
    setTheme,
    toggleSidebar,
    writeLog,
    dispose,
  };
});
