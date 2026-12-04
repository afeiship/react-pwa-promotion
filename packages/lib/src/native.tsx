import { useCallback, useEffect, useRef, useState } from 'react';
import PwaUpdatePrompt from './components/pwa-update-prompt';
import useSwUpdatePolling from './hooks/use-sw-update-polling';
import type { PwaUpdatePromptProps } from './types';

/**
 * 通用入口：不依赖任何构建工具的虚拟模块，自己注册 SW，适用于 Rslib / Rspress /
 * webpack(workbox-webpack-plugin) / 手写 sw.js 等「没有 PWA 插件帮我注册」的场景。
 *
 * ```tsx
 * import PwaUpdatePrompt from '@jswork/react-pwa-promotion/native';
 * <PwaUpdatePrompt swUrl="sw.js" scope="/docs/" />;
 * ```
 *
 * 只用到 Service Worker 规范本身：register → updatefound → waiting → SKIP_WAITING。
 * 自定义 SW 若不响应 `{ type: 'SKIP_WAITING' }`，用 `skipWaitingMessage` 换成自己的协议。
 */
export interface NativePwaUpdatePromptProps
  extends Omit<PwaUpdatePromptProps, 'open' | 'onUpdate' | 'onDismiss'> {
  /** SW 脚本地址，默认 `sw.js`；相对路径按 `document.baseURI` 解析，子路径部署安全 */
  swUrl?: string;
  /** 注册 scope，同域多 SW 时必传 */
  scope?: string;
  /** 通知 waiting worker 的消息体，默认 `{ type: 'SKIP_WAITING' }` */
  skipWaitingMessage?: unknown;
}

const DEFAULT_SKIP_WAITING = { type: 'SKIP_WAITING' };

function isSupported() {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
}

function resolveSwUrl(swUrl?: string) {
  const raw = swUrl || 'sw.js';
  if (typeof document === 'undefined') return raw;
  try {
    return new URL(raw, document.baseURI).href;
  } catch {
    return raw;
  }
}

export function NativePwaUpdatePrompt({
  swUrl,
  scope,
  pollInterval = 0,
  skipWaitingMessage = DEFAULT_SKIP_WAITING,
  ...rest
}: NativePwaUpdatePromptProps) {
  const [needRefresh, setNeedRefresh] = useState(false);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  // 注册 SW 并监听新版本安装完成
  useEffect(() => {
    if (!isSupported()) return;

    let disposed = false;
    let detach: (() => void) | undefined;

    navigator.serviceWorker
      .register(resolveSwUrl(swUrl), scope ? { scope } : undefined)
      .then((reg) => {
        if (disposed) return;
        registrationRef.current = reg;

        // 已经装好但没接管（上次没点更新 / 刷新后仍在等待）→ 直接提示
        if (reg.waiting && navigator.serviceWorker.controller) setNeedRefresh(true);

        const onUpdateFound = () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            // installed + 已有 controller = 可更新的新版本（首次安装不打扰用户）
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              setNeedRefresh(true);
            }
          });
        };

        reg.addEventListener('updatefound', onUpdateFound);
        detach = () => reg.removeEventListener('updatefound', onUpdateFound);
      })
      .catch(() => {
        // 非安全上下文、脚本 404 等：静默降级，不影响页面
      });

    return () => {
      disposed = true;
      detach?.();
    };
  }, [swUrl, scope]);

  // 长驻页面补一层轮询（复用核心的轮询 hook）
  useSwUpdatePolling(pollInterval, () => setNeedRefresh(true));

  const update = useCallback(() => {
    const worker = registrationRef.current?.waiting;
    const reload = () => window.location.reload();

    if (!worker) {
      reload();
      return;
    }

    navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
    worker.postMessage(skipWaitingMessage);
  }, [skipWaitingMessage]);

  return (
    <PwaUpdatePrompt
      {...rest}
      open={needRefresh}
      onUpdate={update}
      onDismiss={() => setNeedRefresh(false)}
    />
  );
}

export default NativePwaUpdatePrompt;