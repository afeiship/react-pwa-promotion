# react-pwa-promotion
> A tiny React update prompt: pure UI core + `/vite` + `/native` adapters (Vite / Rslib / Rspress / webpack).

内核是纯 UI（受控 `open`），Vite 走 `/vite` 入口（内部 `useRegisterSW`，零接线），其它构建工具走 `/native`（自己注册 SW）。

## 安装

```bash
pnpm add @jswork/react-pwa-promotion
```

样式独立成包，需在入口引入一次（`/style.css` 与旧路径 `dist/style.css` 等价）：

```ts
import '@jswork/react-pwa-promotion/style.css';
```

## 选择哪个入口

| 入口 | 场景 | 谁注册 SW | 你需要写的东西 |
| --- | --- | --- | --- |
| `@jswork/react-pwa-promotion` | 自定义 / 状态已自己掌握 | 你自己 | `open` + `onUpdate` |
| `@jswork/react-pwa-promotion/vite` | Vite + `vite-plugin-pwa` | 插件 | 只有一个组件，无 props 也行 |
| `@jswork/react-pwa-promotion/native` | Rslib / Rspress / webpack / 手写 `sw.js` | 组件自己 `register()` | 传 `swUrl`（可选 `scope`） |

三个入口共用同一套组件、主题和样式，产物各自独立，互不牵连——主入口不含任何 Service Worker 依赖，`/vite` 才会 import `virtual:pwa-register/react`，`/native` 只用原生 API。

## Vite（主场景）

`vite.config.ts`：

```ts
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({ registerType: 'prompt', injectRegister: null })
  ]
});
```

`src/vite-env.d.ts`：

```ts
/// <reference types="vite-plugin-pwa/client" />
```

`App.tsx`：

```tsx
import PwaUpdatePrompt from '@jswork/react-pwa-promotion/vite';

export default function App() {
  return <PwaUpdatePrompt pollInterval={30 * 60 * 1000} position="bottom-center" />;
}
```

> `injectRegister` 必须是 `null`（或 `false`），否则插件也会注册一次，和 `/vite` 内部的 `useRegisterSW` 重复。

## 非 Vite（Rslib / Rspress / webpack）

`/native` 自己注册 SW，只依赖 Service Worker 规范：

```tsx
import PwaUpdatePrompt from '@jswork/react-pwa-promotion/native';

export default function Layout() {
  return <PwaUpdatePrompt swUrl="sw.js" pollInterval={60_000} />;
}
```

- `swUrl` 默认 `sw.js`，相对路径按 `document.baseURI` 解析，子路径部署不用改代码
- 子路径部署且同域有多个 SW 时，显式传 `scope`（如 `scope="/docs/"`）
- 逻辑：`register` → `updatefound` → `installing.statechange === 'installed'` 且已有 controller → 弹提示；
  点更新后 `postMessage({ type: 'SKIP_WAITING' })`，等 `controllerchange` 再 `location.reload()`
- 自定义 SW 不认 `SKIP_WAITING` 时，用 `skipWaitingMessage={{ type: 'APPLY_UPDATE' }}` 换消息协议

## 完全自定义

直接用主入口，自己掌握 SW 状态：

```tsx
import { useRegisterSW } from 'virtual:pwa-register/react';
import PwaUpdatePrompt from '@jswork/react-pwa-promotion';

const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();

<PwaUpdatePrompt
  open={needRefresh}
  onUpdate={() => void updateServiceWorker(true)}
  onDismiss={() => setNeedRefresh(false)}
/>;
```

## Props（三个入口通用）

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 仅主入口：是否有新版本待更新 |
| `onUpdate` | `() => void` | — | 仅主入口：点击「重启完成更新」的接管回调 |
| `onDismiss` | `() => void` | — | 仅主入口：点击关闭 / × |
| `swUrl` | `string` | `'sw.js'` | 仅 `/native`：SW 脚本地址 |
| `scope` | `string` | — | 仅 `/native`：注册 scope |
| `skipWaitingMessage` | `unknown` | `{ type: 'SKIP_WAITING' }` | 仅 `/native`：自定义接管消息 |
| `pollInterval` | `number` | `0` | 轮询间隔 ms，`0` 关闭；页面隐藏暂停 |
| `position` | `PwaUpdatePosition \| CSSProperties` | `'top-right'` | 六个预设位置或自定义坐标 |
| `className` | `string` | — | 追加根类名 |
| `theme` | `PwaUpdateTheme` | `'default'` | 内置主题：`default` / `weiyun` / `toast`（= `toast-dark`）/ `toast-light` |
| `lang` | `PwaUpdateLang` | 跟随 `navigator.language` | `'zh-CN' \| 'en-US'` |
| `version` | `string` | — | 标题旁 badge；toast 主题里作为副行 |

## 主题

| 主题 | 布局 | 样式文件 |
| --- | --- | --- |
| `default` | 240px 紧凑卡片，右上角关闭 + 底部右对齐小按钮 | `src/styles/base.scss` |
| `weiyun` | 280px 卡片，标题 + 描述 + 通栏主按钮 | `src/styles/weiyun.scss` |
| `toast` / `toast-dark` | 深色石板卡片：44px 图标 + 标题/副行 + 28px 蓝色更新按钮，关闭坐满右上角 | `src/styles/toast.scss` |
| `toast-light` | 同构白卡版，尺寸一致，只换底色与字色 | `src/styles/toast.scss` |

样式用 **Sass BEM 嵌套**编写，组件本身不往 DOM 注入 `<style>`。新增主题：在 `src/themes/` 建配置、`src/styles/` 建 scss，注册到 `themes/index.ts` 并在 `style.scss` 加一行 `@use`。

## 开发

单包工程（rslib + Rspress + Rstest），文档站即预览站。

```bash
pnpm install
pnpm dev          # Rspress 文档站，端口 4321
pnpm build        # 构建库到 dist/：三个入口 ESM + d.ts + style.css
pnpm test         # Rstest 测试
pnpm typecheck    # 类型检查
pnpm docs:build   # 构建静态文档站到 doc_build/
```

## preview
- https://afeiship.github.io/react-pwa-promotion/

## license
MIT
