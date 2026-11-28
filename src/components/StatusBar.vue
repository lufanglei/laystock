<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useAppStore } from "@/stores/app";

const store = useAppStore();
const now = ref(Date.now());
let timer: number | undefined;

onMounted(() => {
  timer = window.setInterval(() => {
    now.value = Date.now();
  }, 1000);
});
onUnmounted(() => {
  if (timer !== undefined) window.clearInterval(timer);
});

const clock = computed(() =>
  new Date(now.value).toLocaleTimeString("zh-CN", { hour12: false }),
);
const platformText = computed(() =>
  store.appInfo ? `${store.appInfo.platform} / ${store.appInfo.arch}` : "—",
);
const healthy = computed(() => !store.booting && !store.lastError);
const statusText = computed(() => {
  if (store.lastError) return `异常：${store.lastError}`;
  if (store.booting) return "初始化中…";
  return "IPC 通道正常";
});
</script>

<template>
  <footer class="statusbar">
    <span class="status-left">
      <span class="dot" :class="store.lastError ? 'err' : healthy ? 'ok' : ''" />
      {{ statusText }}
    </span>
    <span>{{ platformText }}</span>
    <span class="spacer" />
    <span>Laystock {{ store.appInfo?.version ?? "—" }}</span>
    <span>{{ clock }}</span>
  </footer>
</template>

<style scoped>
.status-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.spacer {
  flex: 1;
}
</style>
