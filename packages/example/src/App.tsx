import { useState } from 'react';
// 主场景：Vite 入口，SW 状态由 useRegisterSW 提供，组件零 wiring
import VitePwaUpdatePrompt from '../../lib/src/vite';
// dev 下 vite-plugin-pwa 的 SW 是空实现，用核心组件（受控 open）预览 UI
import CorePwaUpdatePrompt from '../../lib/src';
import type { PwaUpdateLang, PwaUpdatePosition, PwaUpdateTheme } from '../../lib/src/types';

const positions: PwaUpdatePosition[] = [
  'top-center',
  'bottom-center',
  'top-right',
  'top-left',
  'bottom-right',
  'bottom-left'
];

const themes: PwaUpdateTheme[] = ['default', 'weiyun', 'toast'];

const langs: PwaUpdateLang[] = ['zh-CN', 'en-US'];

export default function App() {
  const [preview, setPreview] = useState(false);
  const [position, setPosition] = useState<PwaUpdatePosition>('bottom-center');
  const [theme, setTheme] = useState<PwaUpdateTheme>('toast');
  const [lang, setLang] = useState<PwaUpdateLang>('zh-CN');

  return (
    <main className="app">
      <h1>react-pwa-promotion</h1>
      <p>Vite 入口：@jswork/react-pwa-promotion/vite，一行搞定 SW 更新提示</p>
      <p>每 6s 轮询一次 SW 更新（示例值），发现新版本自动弹出提示</p>

      {import.meta.env.DEV && (
        <div className="toolbar">
          <button type="button" onClick={() => setPreview(true)}>
            预览提示 UI
          </button>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as PwaUpdateTheme)}>
            {themes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as PwaUpdateLang)}>
            {langs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value as PwaUpdatePosition)}>
            {positions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 真实链路：不需要 open / onUpdate，内部接 useRegisterSW */}
      <VitePwaUpdatePrompt
        pollInterval={6_000}
        position={position}
        theme={theme}
        lang={lang}
        version={theme === 'toast' ? undefined : 'v1.0.19'}
      />

      {/* dev-only：SW 为空实现时预览 UI */}
      {import.meta.env.DEV && (
        <CorePwaUpdatePrompt
          open={preview}
          position={position}
          theme={theme}
          lang={lang}
          version={theme === 'toast' ? undefined : 'v1.0.19'}
          onUpdate={() => setPreview(false)}
          onDismiss={() => setPreview(false)}
        />
      )}
    </main>
  );
}