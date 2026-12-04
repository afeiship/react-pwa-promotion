import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/vite.tsx', 'src/native.tsx'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  cjsInterop: true,

  // react
  minify: true,
  sourcemap: true,
  splitting: true,
  target: 'es6',
  bundle: true,
  // virtual:pwa-register/react 只能在消费方（Vite 项目）解析，不能被我们打包
  external: ['react', 'react-dom', 'virtual:pwa-register/react'],

  outExtension({ format }) {
    return {
      js: `.${format}.js`,
    };
  },
});