<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauri } from "@/lib/ipc";
import { useAppStore } from "@/stores/app";

const store = useAppStore();
const route = useRoute();

const pageTitle = computed(() => (route.meta.title as string | undefined) ?? "概览");
const themeIcon = computed(() => (store.resolvedTheme === "dark" ? "☀" : "☾"));

function windowAction(action: "minimize" | "maximize" | "close"): void {
  if (!isTauri()) return;
  const win = getCurrentWindow();
  if (action === "minimize") void win.minimize();
  else if (action === "maximize") void win.toggleMaximize();
  else void win.close();
}

function toggleTheme(): void {
  void store.setTheme(store.resolvedTheme === "dark" ? "light" : "dark");
}
</script>

<template>
  <header class="titlebar" data-tauri-drag-region>
    <div class="brand" data-tauri-drag-region>
      <span class="brand-mark">L</span>
      <span class="brand-name">Laystock</span>
      <span class="badge accent">基础框架</span>
    </div>

    <div class="tb-center" data-tauri-drag-region>{{ pageTitle }}</div>

    <div class="tb-actions">
      <span
        class="badge"
        :class="store.ipcMode === 'tauri' ? 'success' : ''"
        :title="store.ipcMode === 'tauri' ? '已连接 Rust 运行时' : '浏览器预览模式（IPC 为内存 mock）'"
      >
        <span class="dot" :class="store.ipcMode === 'tauri' ? 'ok' : ''" />
        {{ store.ipcMode === "tauri" ? "Tauri IPC" : "预览模式" }}
      </span>
      <button class="icon-btn" :title="`切换主题（当前 ${store.resolvedTheme}）`" @click="toggleTheme">
        {{ themeIcon }}
      </button>
      <button class="icon-btn" title="折叠 / 展开侧栏" @click="store.toggleSidebar()">☰</button>
      <div class="win-controls">
        <button class="icon-btn" title="最小化" @click="windowAction('minimize')">−</button>
        <button class="icon-btn" title="最大化" @click="windowAction('maximize')">□</button>
        <button class="icon-btn" title="关闭" @click="windowAction('close')">×</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.tb-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 550;
  color: var(--text-secondary);
  pointer-events: none;
}
.tb-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.win-controls {
  display: flex;
  align-items: center;
  gap: 1px;
  margin-left: 4px;
  padding-left: 8px;
  border-left: 1px solid var(--border);
}
</style>
