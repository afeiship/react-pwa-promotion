import type { ThemeDefinition } from './types';

/** Toast 深色（默认）：深色石板卡片 + 蓝色更新按钮 + 右上角关闭，样式见 styles/toast.scss */
export const toastTheme: ThemeDefinition = {
  className: 'react-pwa-promotion--toast',
  layout: 'bar'
};

/** Toast 深色显式别名：与 toast 同一套皮肤，命名成对出现时用它 */
export const toastDarkTheme: ThemeDefinition = {
  className: 'react-pwa-promotion--toast-dark',
  layout: 'bar'
};

/** Toast 浅色：白卡版同构皮肤，蓝绿不变，只换底色与字色 */
export const toastLightTheme: ThemeDefinition = {
  className: 'react-pwa-promotion--toast-light',
  layout: 'bar'
};
