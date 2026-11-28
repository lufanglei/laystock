<script setup lang="ts">
import { computed } from "vue";
import { formatDuration, formatTimestamp } from "@/lib/format";
import { useAppStore } from "@/stores/app";

const store = useAppStore();

const infoRows = computed(() => {
  const info = store.appInfo;
  return [
    { label: "应用", value: info ? `${info.name} v${info.version}` : "—" },
    { label: "标识", value: info?.identifier ?? "—" },
    { label: "平台 / 架构", value: info ? `${info.platform} / ${info.arch}` : "—" },
    { label: "构建 profile", value: info?.build_profile ?? "—" },
    { label: "IPC 模式", value: store.ipcMode },
  ];
});

const capabilities = [
  ["Tauri 2 桌面壳", "原生窗口、Overlay 标题栏、应用菜单、单实例、窗口状态记忆"],
  ["Rust 命令层", "lib / main 分离、命令注册表、共享状态、统一错误类型"],
  ["类型化 IPC 契约", "invoke 封装、serde ↔ TS 类型对齐、事件总线、预览降级"],
  ["配置与日志", "偏好落盘 preferences.json、tauri-plugin-log 日志管线"],
  ["前端工程", "Vue 3 + Vite + TypeScript + Pinia + Router、浅色 / 深色主题"],
  ["构建与交付", "pnpm / Cargo workspace、原生安装包打包、CI 校验"],
];

const extensionPoints = [
  ["src-tauri/src/commands.rs", "新增行情 / 合约 / 账户命令，并在 lib.rs 注册"],
  ["src-tauri/src/app_state.rs", "承载长连接、订阅表、缓存等有状态资源"],
  ["src/lib/ipc.ts + types.ts", "与 Rust 命令同步扩充前后端契约"],
  ["src/router/index.ts", "以懒加载路由挂载行情、图表、交易等页面"],
  ["capabilities/default.json", "按最小权限原则补充网络 / 文件等能力"],
];
</script>

<template>
  <section class="hero card">
    <div class="hero-main">
      <div class="hero-badges">
        <span class="badge accent">v0.1.0 · 基础框架</span>
        <span class="badge">无业务实现</span>
      </div>
      <h1>桌面端底座已就绪</h1>
      <p>
        从 DBX fork 改造而来，数据库客户端业务代码已全部剥离。当前仓库只保留后续开发国内期货看盘终端所需的桌面应用基础架构，并通过下面的自检确认每一层都是可用的。
      </p>
      <div class="hero-actions">
        <button class="btn primary" @click="void store.runPing()">运行一次 IPC 自检</button>
        <RouterLink to="/about" class="btn">查看架构说明</RouterLink>
      </div>
    </div>
    <div class="stack" aria-hidden="true">
      <div class="stack-row"><span>Webview</span><em>Vue 3 · Vite · TS</em></div>
      <div class="stack-arrow">↕ invoke / event</div>
      <div class="stack-row"><span>IPC</span><em>类型化命令契约</em></div>
      <div class="stack-arrow">↕</div>
      <div class="stack-row"><span>Runtime</span><em>Tauri 2 · Rust</em></div>
    </div>
  </section>

  <div v-if="store.lastError" class="error-banner">
    <span class="dot err" />
    <span>框架自检出现异常：{{ store.lastError }}</span>
  </div>

  <h2 class="section-title">框架自检</h2>
  <section class="check-grid">
    <div class="card">
      <div class="card-title">
        运行时信息
        <span class="badge" :class="store.appInfo ? 'success' : ''">{{ store.appInfo ? "已读取" : "读取中" }}</span>
      </div>
      <dl class="kv">
        <template v-for="row in infoRows" :key="row.label">
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </template>
      </dl>
      <p class="muted foot-note">由 Rust 侧 <code>app_info</code> 命令返回</p>
    </div>

    <div class="card">
      <div class="card-title">
        IPC 往返
        <span class="badge" :class="store.pingReply ? 'success' : ''">{{ store.pingReply ? "已连通" : "待测试" }}</span>
      </div>
      <div class="metric">{{ formatDuration(store.pingElapsed ?? Number.NaN) }}</div>
      <p class="muted metric-note">invoke → Rust → 返回 的往返耗时</p>
      <dl class="kv compact">
        <dt>序号</dt><dd>#{{ store.pingReply?.sequence ?? "—" }}</dd>
        <dt>回包</dt><dd>{{ store.pingReply?.echo ?? "—" }}</dd>
        <dt>服务端时间</dt><dd>{{ formatTimestamp(store.pingReply?.server_time_ms ?? 0) }}</dd>
      </dl>
      <button class="btn" :disabled="store.booting" @click="void store.runPing()">发起 ping</button>
    </div>

    <div class="card">
      <div class="card-title">
        事件总线
        <span class="badge" :class="store.readyEvent ? 'success' : 'warn'">{{ store.readyEvent ? "已收到" : "等待中" }}</span>
      </div>
      <p class="muted card-desc">Rust 在启动完成后广播 <code>app://ready</code>，前端通过事件总线封装订阅。</p>
      <dl class="kv compact">
        <dt>事件</dt><dd>app://ready</dd>
        <dt>版本</dt><dd>{{ store.readyEvent?.version ?? "—" }}</dd>
        <dt>时间</dt><dd>{{ formatTimestamp(store.readyEvent?.started_at_ms ?? 0) }}</dd>
      </dl>
    </div>

    <div class="card">
      <div class="card-title">
        配置持久化
        <span class="badge success">已加载</span>
      </div>
      <p class="muted card-desc">偏好由 <code>get/set_preferences</code> 落盘到应用配置目录，重启后自动恢复。</p>
      <dl class="kv compact">
        <dt>主题</dt><dd>{{ store.preferences.theme }}</dd>
        <dt>侧栏折叠</dt><dd>{{ store.preferences.sidebar_collapsed ? "是" : "否" }}</dd>
        <dt>存储</dt><dd>preferences.json</dd>
      </dl>
      <RouterLink to="/settings" class="btn">修改偏好</RouterLink>
    </div>

    <div class="card">
      <div class="card-title">日志通道</div>
      <p class="muted card-desc">前端经 <code>log_message</code> 命令写入原生日志管线（tauri-plugin-log）。</p>
      <button class="btn" @click="void store.writeLog('framework self-check: log channel OK')">
        写一条测试日志
      </button>
      <p class="muted foot-note">预览模式下仅输出到浏览器控制台</p>
    </div>

    <div class="card">
      <div class="card-title">窗口与权限</div>
      <p class="muted card-desc">桌面壳能力由配置与能力白名单声明，业务模块上线时需按最小权限扩充。</p>
      <div class="chip-row">
        <span class="badge">窗口状态记忆</span>
        <span class="badge">单实例</span>
        <span class="badge">应用菜单</span>
        <span class="badge">CSP</span>
        <span class="badge">Capabilities</span>
      </div>
    </div>
  </section>

  <h2 class="section-title">已具备的基础能力</h2>
  <div class="card list-card">
    <div v-for="[title, desc] in capabilities" :key="title" class="list-row">
      <span class="list-mark">✓</span>
      <div><strong>{{ title }}</strong><span class="muted">{{ desc }}</span></div>
    </div>
  </div>

  <h2 class="section-title">预留扩展点（本次不实现）</h2>
  <div class="card list-card">
    <div v-for="[path, desc] in extensionPoints" :key="path" class="list-row">
      <span class="list-mark hollow">+</span>
      <div><code>{{ path }}</code><span class="muted">{{ desc }}</span></div>
    </div>
  </div>

  <div class="hint-box bottom-note">
    本版本不含行情接入、合约模型、K 线、下单或账户逻辑。所有业务页面均为占位且不可点击，便于在接入前先验证桌面应用底座是否稳定。
  </div>
</template>

<style scoped>
.hero {
  display: flex;
  gap: 30px;
  align-items: center;
  justify-content: space-between;
  padding: 26px 28px;
  background: linear-gradient(120deg, var(--bg-surface) 55%, var(--accent-soft));
}
.hero-main {
  max-width: 620px;
}
.hero-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}
h1 {
  margin: 0 0 12px;
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.hero p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.85;
  color: var(--text-secondary);
}
.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
.stack {
  width: 236px;
  flex: 0 0 236px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stack-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  font-size: 11px;
  font-weight: 650;
}
.stack-row em {
  font-style: normal;
  font-weight: 400;
  font-size: 10px;
  color: var(--text-muted);
}
.stack-arrow {
  text-align: center;
  font-size: 10px;
  color: var(--text-muted);
}
.error-banner {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 18px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 12px;
}
.check-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(272px, 1fr));
  gap: 14px;
}
.metric {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--accent);
  margin: 2px 0 2px;
}
.metric-note {
  font-size: 11px;
  margin: 0 0 14px;
}
.kv.compact {
  grid-template-columns: 80px 1fr;
  gap: 6px 10px;
  margin: 0 0 14px;
}
.card-desc {
  font-size: 11.5px;
  line-height: 1.75;
  margin: 0 0 14px;
}
.foot-note {
  font-size: 10.5px;
  margin: 12px 0 0;
}
code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.94em;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--bg-subtle);
}
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.list-card {
  padding: 6px 20px;
}
.list-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
}
.list-row:last-child {
  border-bottom: none;
}
.list-row > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.list-row strong {
  font-weight: 620;
}
.list-row .muted {
  font-size: 11px;
  line-height: 1.6;
}
.list-mark {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
  font-size: 11px;
  font-weight: 700;
}
.list-mark.hollow {
  background: var(--accent-soft);
  color: var(--accent);
}
.bottom-note {
  margin-top: 22px;
}
@media (max-width: 900px) {
  .hero {
    flex-direction: column;
    align-items: stretch;
  }
  .stack {
    width: 100%;
    flex: none;
  }
}
</style>
