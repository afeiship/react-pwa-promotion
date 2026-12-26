import type {
  PwaUpdateLang,
  PwaUpdatePosition,
  PwaUpdateTheme
} from '@jswork/react-pwa-promotion';

export interface PositionPreset {
  value: PwaUpdatePosition;
  label: string;
  anchor: string;
  animation: string;
}

export const POSITIONS: PositionPreset[] = [
  { value: 'top-left', label: '左上', anchor: 'top: 16px; left: 16px', animation: 'in-top' },
  { value: 'top-center', label: '顶部居中', anchor: 'top: 16px; left: 0; right: 0; margin-inline: auto', animation: 'in-top' },
  { value: 'top-right', label: '右上（默认）', anchor: 'top: 16px; right: 16px', animation: 'in-top' },
  { value: 'bottom-left', label: '左下', anchor: 'bottom: 16px; left: 16px', animation: 'in' },
  { value: 'bottom-center', label: '底部居中', anchor: 'bottom: 16px; left: 0; right: 0; margin-inline: auto', animation: 'in' },
  { value: 'bottom-right', label: '右下', anchor: 'bottom: 16px; right: 16px', animation: 'in' }
];

export interface ThemePreset {
  value: PwaUpdateTheme;
  label: string;
  desc: string;
  layout: string;
  swatch: string;
}

export const THEMES: ThemePreset[] = [
  { value: 'default', label: 'default', desc: '240px 紧凑卡片，右对齐小按钮', layout: 'card', swatch: '#6366f1' },
  { value: 'weiyun', label: 'weiyun', desc: '280px 微云风卡片，通栏主按钮', layout: 'card', swatch: '#1f6cff' },
  { value: 'toast', label: 'toast', desc: '深色石板卡片，图标 + 标题/副行 + 更新按钮', layout: 'bar', swatch: '#283448' },
  { value: 'toast-dark', label: 'toast-dark', desc: '同 toast 深色，命名成对供切换', layout: 'bar', swatch: '#283448' },
  { value: 'toast-light', label: 'toast-light', desc: '白卡浅色，蓝绿不变只换底色', layout: 'bar', swatch: '#fbfcfe' }
];

export const LANGS: { value: PwaUpdateLang; label: string }[] = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' }
];

export interface SkinRecipe {
  id: string;
  label: string;
  dot: string;
  vars: Record<string, string>;
}

/** 通过 --rpwa-* CSS 变量叠加自定义皮肤，无需改动组件库源码 */
export const SKIN_RECIPES: SkinRecipe[] = [
  { id: 'none', label: '跟随主题', dot: 'linear-gradient(135deg,#6366f1,#1f6cff,#22c55e)', vars: {} },
  {
    id: 'indigo',
    label: '靛蓝科技',
    dot: '#4f46e5',
    vars: {
      '--rpwa-accent': '#6366f1',
      '--rpwa-btn-primary-bg': '#4f46e5',
      '--rpwa-btn-primary-bg-hover': '#4338ca',
      '--rpwa-progress-bg': '#6366f1'
    }
  },
  {
    id: 'forest',
    label: '森林绿',
    dot: '#059669',
    vars: {
      '--rpwa-accent': '#10b981',
      '--rpwa-btn-primary-bg': '#059669',
      '--rpwa-btn-primary-bg-hover': '#047857',
      '--rpwa-progress-bg': '#10b981'
    }
  },
  {
    id: 'sunset',
    label: '暖橙',
    dot: '#ea580c',
    vars: {
      '--rpwa-accent': '#f97316',
      '--rpwa-btn-primary-bg': '#ea580c',
      '--rpwa-btn-primary-bg-hover': '#c2410c',
      '--rpwa-progress-bg': '#f97316'
    }
  },
  {
    id: 'night',
    label: '暗夜',
    dot: '#0f172a',
    vars: {
      '--rpwa-bg': '#0f172a',
      '--rpwa-color': '#f8fafc',
      '--rpwa-muted': '#94a3b8',
      '--rpwa-border': '#1e293b',
      '--rpwa-hover-bg': '#1e293b',
      '--rpwa-btn-primary-bg': '#38bdf8',
      '--rpwa-btn-primary-color': '#0f172a',
      '--rpwa-btn-primary-bg-hover': '#7dd3fc',
      '--rpwa-accent': '#38bdf8',
      '--rpwa-progress-bg': '#38bdf8'
    }
  }
];

/** 生成高优先级皮肤样式：双类选择器优先级高于主题单类选择器 */
export function skinCss(vars: Record<string, string>, className = 'rpwa-skin'): string {
  const entries = Object.entries(vars);
  if (!entries.length) return '';
  return `.${className}.react-pwa-promotion {\n${entries
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n')}\n}`;
}
