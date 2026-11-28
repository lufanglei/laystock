<script setup lang="ts">
import { useAppStore } from "@/stores/app";
import type { ThemeMode } from "@/lib/types";

const store = useAppStore();

const themes: { value: ThemeMode; label: string; hint: string; icon: string }[] = [
  { value: "light", label: "浅色", hint: "默认，适合长时间看盘", icon: "☀" },
  { value: "dark", label: "深色", hint: "低亮度环境", icon: "☾" },
  { value: "system", label: "跟随系统", hint: "读取系统外观设置", icon: "◐" },
];
</script>

<template>
  <div class="page-head">
    <h1>设置</h1>
    <p>框架级偏好，通过类型化 IPC 写入 Rust 侧的配置文件。</p>
  </div>

  <section class="card block">
    <div class="card-title">外观主题</div>
    <div class="theme-grid">
      <button
        v-for="theme in themes"
        :key="theme.value"
        class="theme-option"
        :class="{ selected: store.preferences.theme === theme.value }"
        @click="void store.setTheme(theme.value)"
      >
        <span class="theme-icon">{{ theme.icon }}</span>
        <span class="theme-label">{{ theme.label }}</span>
        <span class="theme-hint">{{ theme.hint }}</span>
        <span v-if="store.preferences.theme === theme.value" class="theme-check">✓</span>
      </button>
    </div>
    <p class="muted note">当前生效主题：{{ store.resolvedTheme }}（偏好值：{{ store.preferences.theme }}）</p>
  </section>

  <section class="card block">
    <div class="card-title">界面</div>
    <div class="setting-row">
      <div>
        <strong>侧栏默认折叠</strong>
        <span class="muted">启动时收起左侧导航，给内容区更多空间</span>
      </div>
      <button class="btn" @click="void store.toggleSidebar()">
        {{ store.preferences.sidebar_collapsed ? "已折叠" : "已展开" }}
      </button>
    </div>
  </section>

  <section class="card block">
    <div class="card-title">运行时</div>
    <dl class="kv">
      <dt>IPC 模式</dt><dd>{{ store.ipcMode }}</dd>
      <dt>配置文件</dt><dd>app_config_dir / preferences.json</dd>
      <dt>日志管线</dt><dd>tauri-plugin-log</dd>
      <dt>窗口状态</dt><dd>tauri-plugin-window-state</dd>
      <dt>单实例</dt><dd>tauri-plugin-single-instance</dd>
    </dl>
    <div class="hint-box note">
      设置修改后立即写入磁盘；在浏览器预览模式下由内存 mock 承接，不会落盘。
    </div>
  </section>
</template>

<style scoped>
.page-head {
  margin-bottom: 22px;
}
h1 {
  margin: 0 0 7px;
  font-size: 22px;
  font-weight: 700;
}
.page-head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-secondary);
}
.block {
  margin-bottom: 14px;
  max-width: 820px;
}
.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
}
.theme-option {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
}
.theme-option:hover {
  border-color: var(--border-strong);
}
.theme-option.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.theme-icon {
  font-size: 17px;
}
.theme-label {
  font-size: 12.5px;
  font-weight: 650;
}
.theme-hint {
  font-size: 10.5px;
  color: var(--text-muted);
}
.theme-check {
  position: absolute;
  top: 10px;
  right: 11px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}
.note {
  margin: 14px 0 0;
  font-size: 11.5px;
}
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.setting-row > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12.5px;
}
.setting-row .muted {
  font-size: 11px;
}
</style>
