# AGENTS.md

## Commands

- `pnpm run build` — 构建库（rslib bundleless：三个入口 ESM + d.ts 到 `dist/`，再 sass 编译 `dist/style.css`）
- `pnpm run dev` — Rspress 文档站开发服务器（不是库的 watch 构建），默认端口 4321
- `pnpm run test` — Rstest + Testing Library，单次运行
- `pnpm run test:watch` — Rstest 监听模式
- `pnpm run typecheck` — `tsc --noEmit`
- `pnpm run docs:build` — 构建静态文档站到 `doc_build/`，再执行 `scripts/stamp.mjs` 注入构建戳
- `pnpm run docs:preview` — 本地预览 `doc_build/`（同样使用 4321 端口）
- `pnpm run release` — release-it 发版（配置在 `.release-it.json`）

## 约定

- 三入口组件库：核心组件在 `src/components/pwa-update-prompt.tsx`，样式在 `src/styles/*.scss`（Sass BEM 嵌套），三个入口 `src/index.ts` / `src/vite.tsx` / `src/native.tsx` 各自独立产物。
- props 的 JSDoc 会被 `@rspress/plugin-api-docgen` 抽成 API 表格（入口 `src/components/pwa-update-prompt.tsx`），必须写中文说明，默认值用 `@default`。
- 类名前缀统一用 `react-pwa-promotion`；主题色通过 `--rpwa-*` CSS 自定义属性覆盖。
- 测试放 `__tests__/`，用 `@rstest/core` 的全局 `describe/it/expect`（`globals: true`），不要引 vitest；`__tests__/rstest.setup.ts` 里注册 jest-dom matchers 与 `afterEach(cleanup)`，别删。
- Rstest 的 mock 工具是**运行时全局 `rs`**（`rs.fn` / `rs.mocked` / `rs.clearAllMocks`），不要从 `@rstest/core` import `vi`（会得到 undefined）。模块 mock 用 `rs.mock(path, { spy: true })`。
- 文档站根目录是 `__sites__`（不是 `docs/`）。demo 写在 `jsx preview` 代码块里，`export default` 一个无 props 的组件；文档里的包名 import 通过 Rspress 别名指向 `src/`，改源码即时生效。
- 文档站的 `@rspress/core/theme` `Link` 组件用 `href`（不是 `to`），传 `to` 会 SSR 成 `href="/"`；Rspress 主题的 `a.rp-link` 样式排在 `globalStyles` 之后，按钮等链接需在 `site.css` 用 `.rp-doc a...` 提高优先级覆盖颜色与下划线。暗色模式类名为 `html.rp-dark`（同时兼容 `html.dark`）。
- `__sites__/_components/` 放文档站共享交互组件（Playground / 位置矩阵 / 主题画廊 / Stage），**必须用 `_` 前缀目录**：Rspress 会把根目录下非 `_` 前缀的 `.ts/.tsx` 识别为页面路由并触发 SSG 报错。`site.css` 为文档站专属样式，与 `component.css`（库样式）分开由 `tailwind.css` 引入。
- 多提示并排预览依赖 `.rpwa-stage` 的 `transform: translateZ(0)`：为内部 `position: fixed` 建立包含块，避免提示覆盖整页。
- 文档站开发/预览端口在 `rspress.config.ts` 的 `builderConfig.server.port` 固定为 4321。
- 组件 SCSS 不能与 Tailwind v4 混编：文档站通过 `sass` 把 `src/styles/style.scss` 预编译到 `__sites__/component.css`（已 gitignore），由 `__sites__/tailwind.css` 引入；`dev` / `docs:build` 脚本自动先编译。
- 文档站对自身三个入口用 Rspress alias 指向源码（`native`/`vite`/`style.css` 的精确路径必须先于主包名），`virtual:pwa-register/react` 只在 bundleless 产物里保留 import，由消费方 Vite 解析。
- 文档 demo 使用 Tailwind CSS class 写布局。Tailwind v4 在 `__sites__/tailwind.css` 引入（同时引入 `src/style.css`），`rspress.config.ts` 通过 `globalStyles` 与 `pluginTailwindcss()` 接入。Tailwind 会直接扫描 `.mdx` 文本，因此 class 要写成完整静态字符串，不要拼接。
- 版本号由 `rslib.config.ts` 与 `rspress.config.ts` 的 `source.define` 注入 `__PKG_VERSION__`（源码不 import `../package.json`）。
- 部署到 GitHub Pages 项目页时必须设 `DOC_BASE=/react-pwa-promotion/`：`rspress.config.ts` 用它设置 base 并注入 `__DOC_BASE__`，PWA 的 manifest / icon 绝对路径也依赖它。
- PWA：静态资源在 `__sites__/public`，`__sites__/_pwa-update.tsx` 常驻注册 SW 与更新提示；`scripts/stamp.mjs` 把同一个构建戳写进 HTML 和 `sw.js`。
- PWA 更新提示依赖 SW 字节变化：`scripts/stamp.mjs` 用 `node:crypto` 对 `doc_build/` 的内容算指纹（排除 `sw.js`、HTML 先剥旧戳再计入）。**不要用 `@jswork/build-stamp` 的 `computeBuildHash`**——它只认 `name-hash.ext`（连字符），而 Rspress 产物是 `name.hash.ext`（点号），会导致指纹恒定、`sw.js` 永不更新。
- CI：`.github/workflows/docs.yml` 在 push `main` 时依次执行 `pnpm install --frozen-lockfile`、`pnpm docs:build`、上传 `doc_build/` 并部署 Pages。脚本名是 `docs:build`，不要写成 `doc:build`。
- 发版：`.release-it.json` 里 `github.releaseNotes` 用 `${latestTag ? latestTag + '...main' : 'HEAD'}` 兼容仓库无 tag 的首次发版；`after:init` 的 `t2k` 会同步 GitHub topics 到 npm keywords，`after:bump` 会跑 `pnpm run build`。

## Docs

- Rslib: https://rslib.rs/llms.txt
- Rsbuild: https://rsbuild.rs/llms.txt
- Rspress: https://rspress.rs/llms.txt
- Rstest: https://rstest.rs/llms.txt
- Tailwind CSS: https://tailwindcss.com/docs
- Rspress + Tailwind CSS: https://rspress.rs/ui/tailwindcss
