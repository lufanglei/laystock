<script setup lang="ts">
import { useAppStore } from "@/stores/app";

const store = useAppStore();

const stack = [
  ["桌面运行时", "Tauri 2 / Rust 2021"],
  ["前端", "Vue 3 · TypeScript · Vite 6"],
  ["状态与路由", "Pinia · vue-router"],
  ["原生插件", "log · window-state · single-instance"],
  ["打包", "pnpm · Cargo workspace · .app / .dmg"],
];
</script>

<template>
  <div class="page-head">
    <h1>关于</h1>
    <p>期货交易终端的桌面应用起点，当前仅包含基础框架。</p>
  </div>

  <section class="card block about-hero">
    <span class="brand-mark large">L</span>
    <div>
      <div class="about-name">Laystock</div>
      <div class="muted">
        v{{ store.appInfo?.version ?? "0.1.0" }} ·
        {{ store.appInfo?.build_profile ?? "—" }} ·
        {{ store.appInfo?.platform ?? "—" }} / {{ store.appInfo?.arch ?? "—" }}
      </div>
      <div class="about-badges">
        <span class="badge accent">基础框架</span>
        <span class="badge">Apache-2.0</span>
        <span class="badge">无业务实现</span>
      </div>
    </div>
  </section>

  <section class="card block">
    <div class="card-title">技术栈</div>
    <dl class="kv wide">
      <template v-for="[name, value] in stack" :key="name">
        <dt>{{ name }}</dt>
        <dd>{{ value }}</dd>
      </template>
    </dl>
  </section>

  <section class="card block">
    <div class="card-title">改造范围</div>
    <p class="para">
      本仓库从 DBX（Apache-2.0）fork 而来。数据库客户端的全部业务实现 —— 驱动、SQL 编辑器、
      AI / MCP / CLI / 插件子系统、文档与部署资产 —— 均已移除，仅保留跨平台桌面应用壳与工程底座。
    </p>
    <p class="para">
      新增的 Rust 命令层、共享状态、配置持久化、统一错误类型与类型化 IPC 契约，是为后续挂载行情、
      图表与交易模块准备的接线位；本版本没有实现任何期货相关功能。
    </p>
    <div class="hint-box">
      常用命令：<code>make dev</code> 开发运行 · <code>make build</code> 前端构建 ·
      <code>make bundle</code> 产出安装包 · <code>make check</code> 类型与编译检查 ·
      <code>make test</code> 单测
    </div>
  </section>

  <section class="card block">
    <div class="card-title">许可</div>
    <p class="para">
      Apache License, Version 2.0。原始许可文本见仓库根目录 <code>LICENSE</code>，
      衍生与归属说明见 <code>NOTICE</code>。
    </p>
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
.about-hero {
  display: flex;
  align-items: center;
  gap: 18px;
}
.brand-mark.large {
  width: 58px;
  height: 58px;
  border-radius: 16px;
  font-size: 27px;
}
.about-name {
  font-size: 19px;
  font-weight: 700;
  margin-bottom: 4px;
}
.about-hero .muted {
  font-size: 11.5px;
}
.about-badges {
  display: flex;
  gap: 7px;
  margin-top: 11px;
}
.kv.wide {
  grid-template-columns: 130px 1fr;
}
.para {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.85;
  color: var(--text-secondary);
}
code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.94em;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--bg-subtle);
}
</style>
