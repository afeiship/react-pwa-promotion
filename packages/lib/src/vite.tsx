import { useRegisterSW } from 'virtual:pwa-register/react';
import PwaUpdatePrompt from './components/pwa-update-prompt';
import useSwUpdatePolling from './hooks/use-sw-update-polling';
import type { PwaUpdatePromptProps } from './types';

/**
 * Vite 专用入口：内部直接消费 `virtual:pwa-register/react`，把 SW 状态接到纯 UI 组件上。
 * 使用方只需要：
 *
 * ```tsx
 * import PwaUpdatePrompt from '@jswork/react-pwa-promotion/vite';
 * <PwaUpdatePrompt position="bottom-center" />;
 * ```
 *
 * 宿主侧要求：`vite-plugin-pwa` 用 `registerType: 'prompt'` + `injectRegister: null`，
 * 注册交给这里的 `useRegisterSW`，避免插件自动注册重复。
 */
export type VitePwaUpdatePromptProps = Omit<
  PwaUpdatePromptProps,
  'open' | 'onUpdate' | 'onDismiss'
>;

export function VitePwaUpdatePrompt({
  pollInterval = 0,
  ...rest
}: VitePwaUpdatePromptProps) {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW();

  // 长驻页面不导航发现不了新版本，这里补一层轮询（复用核心的轮询 hook）
  useSwUpdatePolling(pollInterval, () => setNeedRefresh(true));

  return (
    <PwaUpdatePrompt
      {...rest}
      open={needRefresh}
      onDismiss={() => setNeedRefresh(false)}
      onUpdate={() => void updateServiceWorker(true)}
    />
  );
}

export default VitePwaUpdatePrompt;