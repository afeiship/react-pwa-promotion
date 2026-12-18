import PwaUpdatePrompt from '@jswork/react-pwa-promotion/native';
import '@jswork/react-pwa-promotion/style.css';

// 构建期由 rspress.config.ts 的 source.define 注入
declare const __DOC_BASE__: string;
declare const __DOC_DEV__: boolean;

const BASE = typeof __DOC_BASE__ === 'string' ? __DOC_BASE__ : '/';
const IS_DEV = typeof __DOC_DEV__ === 'boolean' ? __DOC_DEV__ : false;
const POLL_INTERVAL = 5 * 1000;

/**
 * 常驻组件（Rspress globalUIComponents）：注册 Service Worker + 新版本提示。
 * 开发态不注册，避免残留 worker 干扰热更新。
 */
export default function PwaUpdate() {
  if (IS_DEV) return null;

  return (
    <PwaUpdatePrompt
      swUrl={`${BASE}sw.js`}
      scope={BASE}
      pollInterval={POLL_INTERVAL}
      theme="weiyun"
      lang='zh-CN'
      position="top-right"
    />
  );
}
