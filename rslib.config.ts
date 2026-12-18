import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rslib/core';

const pkg = JSON.parse(readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));

// rslib 内置的 lib 级 banner，js/css/dts 三处各注入一次，不需要额外插件。
const meta = [pkg.name, `v${pkg.version}`, pkg.license, pkg.homepage || pkg.repository?.url]
  .filter(Boolean)
  .join(' | ');
const BANNER = `/*! ${meta} */`;

export default defineConfig({
  // bundleless 模式：保留 src/** 的模块结构，index/vite/native 三个入口各自产出。
  // 虚拟模块 virtual:pwa-register/react 的 import 原样保留，由消费方（Vite）解析。
  bundle: false,
  dts: true,
  banner: { js: BANNER, css: BANNER, dts: BANNER },
  source: {
    define: {
      __PKG_VERSION__: JSON.stringify(pkg.version),
    },
  },
  output: {
    target: 'web',
    minify: { js: false, css: true },
  },
  plugins: [pluginReact(), pluginSass()],
});
