import * as path from 'node:path';
import { readFileSync } from 'node:fs';
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss';
import { defineConfig } from '@rspress/core';
import { pluginApiDocgen } from '@rspress/plugin-api-docgen';
import { pluginPreview } from '@rspress/plugin-preview';

const PKG_NAME = '@jswork/react-pwa-promotion';
const pkg = JSON.parse(readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
// 部署到 Pages 项目页时把 DOC_BASE 设成 '/<repo-name>/'（对应 Rspress 的 base）
const BASE = process.env.DOC_BASE || '/';

export default defineConfig({
  root: path.join(__dirname, '__sites__'),
  title: 'react-pwa-promotion',
  lang: 'zh',
  base: BASE,
  head: [
    ['link', { rel: 'manifest', href: `${BASE}manifest.webmanifest` }],
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}icon-192.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${BASE}icon-192.png` }],
    ['meta', { name: 'theme-color', content: '#0b1020' }],
    ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
    ['meta', { name: 'apple-mobile-web-app-title', content: 'react-pwa-promotion' }],
  ],
  globalUIComponents: [path.join(__dirname, '__sites__/_pwa-update.tsx')],
  globalStyles: path.join(__dirname, '__sites__/tailwind.css'),
  builderConfig: {
    server: {
      port: 4321,
    },
    plugins: [pluginTailwindcss()],
    source: {
      define: {
        __DOC_BASE__: JSON.stringify(BASE),
        __DOC_DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
        __PKG_VERSION__: JSON.stringify(pkg.version),
      },
    },
    resolve: {
      alias: {
        // 文档 demo 与 PWA 提示组件都 import 本包名，全部指向源码，改完即时热更新。
        // 精确子路径必须先于主路径，否则 /native 会被主入口吞掉。
        [`${PKG_NAME}/native`]: path.join(__dirname, 'src/native.tsx'),
        [`${PKG_NAME}/vite`]: path.join(__dirname, 'src/vite.tsx'),
        [`${PKG_NAME}/style.css`]: path.join(__dirname, 'src/styles/style.scss'),
        [PKG_NAME]: path.join(__dirname, 'src/index.ts'),
      },
    },
  },
  plugins: [
    pluginApiDocgen({
      entries: {
        PwaUpdatePrompt: './src/components/pwa-update-prompt.tsx',
      },
      apiParseTool: 'react-docgen-typescript',
    }),
    pluginPreview(),
  ],
});
