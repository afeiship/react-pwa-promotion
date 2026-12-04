# @jswork/react-pwa-promotion
> React PWA 版本升级提示。内核是纯 UI，再按场景提供两个薄适配入口：`/vite` 与 `/native`。

## 安装

```shell
pnpm add @jswork/react-pwa-promotion
```

样式是独立文件，在入口引入一次（`/style.css` 与老路径 `dist/style.css` 等价）：

```ts
import '@jswork/react-pwa-promotion/style.css';
```

## 选择哪个入口

| 入口 | 场景 | 谁注册 SW | 你需要写的东西 |
| --- | --- | --- | --- |
| `@jswork/react-pwa-promotion` | 自定义 / 状态已自己掌握 | 你自己 | `open` + `onUpdate` |
| `@jswork/react-pwa-promotion/vite` | Vite + `vite-plugin-pwa` | 插件 | 只有一个组件，无 props 也行 |
| `@jswork/react-pwa-promotion/native` | Rslib / Rspress / webpack / 手写 `sw.js` | 组件自己 `register()` | 传 `swUrl`（可选 `scope`） |

三个入口共用同一套组件、主题和样式文件，产物各自独立打包，互不牵连——主入口不含任何 Service Worker 依赖，
`/vite` 才会 import `virtual:pwa-register/react`，`/native` 只用原生 API。

## Vite（主场景）

`vite.config.ts`：

```ts
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // 检测到新版本不自动刷新；注册交给包里的 /vite 入口
    VitePWA({ registerType: 'prompt', injectRegister: null })
  ]
});
```

`src/vite-env.d.ts`：

```ts
/// <reference types="vite-plugin-pwa/client" />
```

`App.tsx`——没有 `useRegisterSW`，没有 `open` / `onUpdate`：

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
- 自定义 SW 不认 `SKIP_WAITING` 的话，用 `skipWaitingMessage={{ type: 'APPLY_UPDATE' }}` 换成自己的消息：

```js
// sw.js
self.addEventListener('message', (e) => {
  if (e.data?.type === 'APPLY_UPDATE') self.skipWaiting();
});
```

webpack 侧用 `workbox-webpack-plugin` 的 `GenerateSW` 时，记得关掉自动接管，否则用户看不到提示：

```js
new GenerateSW({ skipWaiting: false, clientsClaim: false });
```

## 完全自定义

不想要内建逻辑，就直接用主入口，自己掌握 SW 状态：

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
| `open` | `boolean` | — | 仅主入口：是否有新版本待更新，由宿主 SW 状态提供 |
| `onUpdate` | `() => void` | — | 仅主入口：点击「重启完成更新」的接管回调 |
| `onDismiss` | `() => void` | — | 仅主入口：点击关闭 / × |
| `swUrl` | `string` | `'sw.js'` | 仅 `/native`：SW 脚本地址 |
| `scope` | `string` | — | 仅 `/native`：注册 scope |
| `skipWaitingMessage` | `unknown` | `{ type: 'SKIP_WAITING' }` | 仅 `/native`：自定义接管消息 |
| `pollInterval` | `number` | `0` | 轮询检查新版本间隔 ms，`0` 关闭；页面隐藏暂停，切回可见立即检查 |
| `position` | `PwaUpdatePosition \| CSSProperties` | `'top-right'` | 六个预设位置（四角 + 上下居中），或传样式对象自定义坐标 |
| `className` | `string` | — | 追加根类名 |
| `theme` | `PwaUpdateTheme` | `'default'` | 内置主题：`weiyun`（微云风卡片）、`toast`（居中胶囊条） |
| `lang` | `PwaUpdateLang` | 跟随 `navigator.language` | `'zh-CN' \| 'en-US'`，决定默认文案 |
| `version` | `string` | — | 新版本号，显示为标题旁 badge（原样展示） |

`PwaUpdatePosition` = `'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right' | 'top-left' | 'top-center'`。

## 构建

```shell
pnpm build
```

- `tsup` 三个 entry：`index` / `vite` / `native` → 各自 cjs + esm + d.ts，`virtual:pwa-register/react` 标记 external
- `sass` → 把 `src/styles/style.scss` 编译为 `dist/style.css`（`@use` 内联各模块 + 嵌套展开 + compressed）

`package.json` 用 `exports` 暴露 `.` / `./vite` / `./native` / `./style.css`，并保留 `./*` 通配以兼容深路径引入；
`sideEffects: ["**/*.css"]` 保证打包器不会误删样式。

`src/styles/` 下的 SCSS 用 **Sass BEM 嵌套**（`$p` 变量 + `&__element`）写，编译产物是扁平选择器，不依赖浏览器对 CSS Nesting 的支持。组件本身不往 DOM 注入 `<style>`。

## 主题

| 主题 | 布局 | 样式文件 |
| --- | --- | --- |
| `default` | 240px 紧凑卡片，底部右对齐小按钮 | `src/styles/base.scss` |
| `weiyun` | 280px 卡片，标题 + 描述 + 通栏主按钮，右上角关闭 | `src/styles/weiyun.scss` |
| `toast` | 深色渐变胶囊条：绿色勾 + 单行文案 + 蓝色胶囊按钮和关闭；≤639px 堆叠成小卡片 | `src/styles/toast.scss` |

所有主题共用同一套文案（`src/constants.ts`）：标题「新版本已就绪」、描述「本次更新带来体验优化与已知问题修复，欢迎升级到最新版本体验。」、按钮「重启完成更新」，英文同理。

新增主题：在 `src/themes/` 下建 `<name>.ts`（定义类名与布局）、在 `src/styles/` 下建 `<name>.scss`（样式），
在 `src/themes/index.ts` 注册，并在 `src/styles/style.scss` 里加一行 `@use`。

## 特性

- 默认 240px 紧凑卡片、小按钮；按钮带 hover / 按下 / 键盘焦点反馈
- 三种内置主题（default / weiyun / toast），共用同一套文案
- 六种预设位置（四角 + 上下居中），也支持自定义坐标
- 自带入场动画，并尊重 `prefers-reduced-motion`
- 主入口零 SW 依赖，Vite 一行接入，其他构建工具走 `/native`