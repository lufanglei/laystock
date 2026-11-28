# Laystock · 桌面端基础框架

从 [DBX](https://github.com/t8y2/dbx) fork 后剥离全部数据库客户端业务代码，只保留后续开发**国内期货看盘 / 交易终端**所需的桌面应用底座。

> 当前版本 **不包含任何期货相关实现**：没有行情接入、合约模型、K 线、下单或账户逻辑。仓库里只有一个能跑起来的空壳，以及后续接入业务模块所需的工程基础设施。

## 保留了什么

| 层 | 内容 |
| --- | --- |
| 桌面壳 | Tauri 2 应用配置、主窗口（Overlay 标题栏）、窗口尺寸记忆、单实例、应用菜单、Capabilities 权限白名单、应用图标、macOS/Windows/Linux 打包配置 |
| Rust 侧 | `lib` / `main` 分离、插件装配、命令注册、共享状态 `AppState`、统一错误类型、配置持久化（`app_config_dir/preferences.json`）、日志、启动事件广播 |
| 前后端契约 | 类型化 IPC 封装（`invoke`）、事件总线（`listen`）、Rust `serde` 结构与 TS 类型一一对应、命令级错误处理 |
| 前端工程 | Vue 3 + TypeScript + Vite + Pinia + vue-router、布局骨架（标题栏 / 侧栏 / 内容区 / 状态栏）、浅色/深色主题、设置持久化、浏览器预览降级 |
| 工程化 | npm / Cargo workspace、typecheck、单测骨架、Makefile、GitHub Actions、Apache-2.0 许可与 NOTICE |

## 目录

```
.
├── src/                     前端
│   ├── lib/ipc.ts           类型化 IPC 契约（Tauri / 浏览器预览双模式）
│   ├── lib/events.ts        事件总线封装
│   ├── lib/types.ts         与 Rust serde 对齐的共享类型
│   ├── stores/app.ts        全局状态（偏好、运行时信息、自检结果）
│   ├── router/              路由表 —— 后续业务模块在此挂载
│   ├── components/         标题栏 / 侧栏 / 状态栏
│   ├── views/               概览（框架自检） / 设置 / 关于
│   └── styles/base.css      设计变量与主题
├── src-tauri/               Rust 桌面壳
│   ├── src/lib.rs           应用装配入口
│   ├── src/commands.rs      IPC 命令
│   ├── src/app_state.rs     共享状态
│   ├── src/config.rs        配置读写
│   ├── src/error.rs         统一错误类型
│   ├── src/menu.rs          应用菜单
│   ├── capabilities/        权限白名单
│   └── tauri.conf.json      窗口与打包配置
├── Cargo.toml               Rust workspace
├── package.json             npm 工程
└── Makefile
```

## 运行

```bash
make install     # npm install + cargo fetch
make dev         # 开发模式（Tauri 窗口）
make build       # typecheck + 前端构建
make bundle      # 产出原生安装包（macOS: .app / .dmg）
make dmg         # 已构建 .app 后，直接重打 HFS+ 拖拽安装盘（沙箱等环境下 bundle_dmg.sh 失败时使用）
make check       # typecheck + cargo check
make test        # 前端单测 + Rust 单测
```

也可以直接用 `npm run dev` 在浏览器里预览 UI（非 Tauri 环境下 IPC 层自动降级为内存 mock）。

## 框架自检

首页提供一组自检卡片，用来确认底座是活的而非静态页面：

- **运行时信息** — 由 Rust 侧 `app_info` 返回应用名、版本、平台、架构、构建 profile
- **IPC 链路** — `ping` 命令往返耗时与序号，验证 `invoke` 通道
- **事件总线** — 接收 Rust 在启动时广播的 `app://ready`
- **配置持久化** — 主题与侧栏偏好经 `get/set_preferences` 落盘到 `preferences.json`
- **日志通道** — `log_message` 命令写入 `tauri-plugin-log`

## 后续接入业务的推荐扩展点

这些只是预留位置，当前没有任何实现：

1. `src-tauri/src/commands.rs` — 增加行情 / 合约 / 账户等命令，或拆成 `commands/market.rs` 等模块并在 `lib.rs` 注册
2. `src-tauri/src/app_state.rs` — 放长连接、订阅表、缓存等有状态资源
3. `src/lib/ipc.ts` + `src/lib/types.ts` — 与新增 Rust 命令同步扩充契约
4. `src/router/index.ts` — 挂载行情、自选、图表、交易等页面
5. `src-tauri/capabilities/default.json` — 按最小权限原则补充新能力（网络、文件等）
6. `tauri.conf.json` 的 `bundle` — 补充签名、更新器、多平台安装包配置

## 许可

Apache-2.0，详见 [LICENSE](./LICENSE) 与 [NOTICE](./NOTICE)。
