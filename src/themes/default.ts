import type { ThemeDefinition } from './types';

/** 默认主题：紧凑卡片 + 右上角关闭，结构样式见 src/styles/base.scss */
export const defaultTheme: ThemeDefinition = {
  layout: 'card',
  closeButton: true
};
