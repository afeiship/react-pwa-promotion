# example

Vite + `vite-plugin-pwa` 的真实链路演示：`registerType: 'prompt'` 让 SW 检测到新版本后不自动刷新，交给组件提示用户。

```shell
pnpm install   # 在仓库根目录执行
pnpm dev
```

- 主要代码就是一行：`import PwaUpdatePrompt from '../../lib/src/vite'`，不需要 `useRegisterSW`，也不需要 `open` / `onUpdate`
- `vite.config.ts` 用 `injectRegister: null`：注册交给 `/vite` 入口内部，避免和插件重复注册
- dev 下 SW 是空实现，点「预览提示 UI」用核心组件（受控 `open`）看效果，旁边下拉框可实时切换主题、语言、位置
- `main.tsx` 直接引入 `lib/src/styles/style.scss`（开发时走源码）；正式使用组件包时改成 `import '@jswork/react-pwa-promotion/style.css'`
- 生产链路：`pnpm build && pnpm preview` → 改点代码再 build → 刷新页面，SW 检测到新版本就会弹窗，点「重启完成更新」刷新到新版
