# react-pwa-promotion
> A tiny React update prompt: pure UI core + `/vite` + `/native` adapters (Vite / Rslib / Rspress / webpack).

内核是纯 UI（受控 `open`），Vite 走 `/vite` 入口（内部 `useRegisterSW`，零 wiring），其它构建工具走 `/native`（自己注册 SW）。

包管理器统一用 **pnpm**（`pnpm-workspace.yaml` + `packageManager` 字段）。

## 结构

| 目录 | 说明 |
| --- | --- |
| `packages/lib` | 组件库 `@jswork/react-pwa-promotion`：`index` / `vite` / `native` 三个入口，tsup 产出 cjs / esm / d.ts，`src/styles/style.scss` 用 sass 编译成 `dist/style.css` |
| `packages/example` | Vite + `vite-plugin-pwa`（`registerType: 'prompt'`）示例，演示真实 SW 更新链路 |

## 命令

```shell
pnpm install
pnpm dev        # 启动 example（含 dev 模拟开关）
pnpm ln:build   # 构建 lib：tsup + sass
```

用法见 [packages/lib/README.md](packages/lib/README.md)。
