import { withRslibConfig } from '@rstest/adapter-rslib';
import { defineConfig } from '@rstest/core';

export default defineConfig({
  extends: withRslibConfig(),
  // 让 rs / expect 等工具作为全局注入，测试文件无需逐个 import
  globals: true,
  setupFiles: ['./__tests__/rstest.setup.ts'],
});
