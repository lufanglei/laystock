<script setup lang="ts">
import { useAppStore } from "@/stores/app";

const store = useAppStore();

const frameworkLinks = [
  { to: "/", icon: "◈", label: "概览" },
  { to: "/settings", icon: "⚙", label: "设置" },
  { to: "/about", icon: "ⓘ", label: "关于" },
];

// Placeholder entries only. They are intentionally disabled: no business
// module (quotes, watchlist, charts, trading) is implemented in this repo.
const moduleSlots = [
  { icon: "▤", label: "行情" },
  { icon: "☆", label: "自选" },
  { icon: "◫", label: "图表" },
  { icon: "⇄", label: "交易" },
];
</script>

<template>
  <aside class="sidebar" :class="{ collapsed: store.preferences.sidebar_collapsed }">
    <div class="nav-group">
      <div v-if="!store.preferences.sidebar_collapsed" class="nav-label">框架</div>
      <RouterLink
        v-for="link in frameworkLinks"
        :key="link.to"
        :to="link.to"
        class="nav-item"
        :class="{ active: $route.path === link.to }"
        :title="link.label"
      >
        <span class="nav-icon">{{ link.icon }}</span>
        <span v-if="!store.preferences.sidebar_collapsed" class="nav-text">{{ link.label }}</span>
      </RouterLink>
    </div>

    <div class="nav-group">
      <div v-if="!store.preferences.sidebar_collapsed" class="nav-label">业务模块 · 预留</div>
      <div
        v-for="slot in moduleSlots"
        :key="slot.label"
        class="nav-item disabled"
        :title="`${slot.label}：扩展位，尚未实现`"
      >
        <span class="nav-icon">{{ slot.icon }}</span>
        <span v-if="!store.preferences.sidebar_collapsed" class="nav-text">
          {{ slot.label }}
          <em>待接入</em>
        </span>
      </div>
    </div>

    <div v-if="!store.preferences.sidebar_collapsed" class="side-foot">
      <div class="side-foot-title">当前范围</div>
      <p>仅桌面壳与工程底座，未包含任何期货业务实现。</p>
    </div>
  </aside>
</template>

<style scoped>
.nav-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 20px;
}
.nav-label {
  padding: 0 10px 7px;
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  white-space: nowrap;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  height: 36px;
  padding: 0 10px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 12.5px;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease;
}
.nav-item:hover {
  background: var(--bg-hover);
}
.nav-item.active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}
.nav-item.disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.nav-icon {
  width: 18px;
  flex: 0 0 18px;
  text-align: center;
  font-size: 14px;
}
.nav-text {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
}
.nav-text em {
  font-size: 9.5px;
  font-style: normal;
  color: var(--text-muted);
}
.side-foot {
  margin-top: auto;
  padding: 12px 11px;
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
  border: 1px solid var(--border);
}
.side-foot-title {
  font-size: 11px;
  font-weight: 650;
  margin-bottom: 6px;
}
.side-foot p {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.65;
  color: var(--text-muted);
}
</style>
