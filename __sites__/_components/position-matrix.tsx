import { useState } from 'react';
import PwaUpdatePrompt from '@jswork/react-pwa-promotion';
import type { PwaUpdateTheme } from '@jswork/react-pwa-promotion';
import Stage from './stage';
import { POSITIONS, THEMES } from './presets';

/** 六种预设位置 × 三种主题的并排矩阵，全部借助 Stage 的 fixed 包含块隔离 */
export default function PositionMatrix() {
  const [theme, setTheme] = useState<PwaUpdateTheme>('weiyun');
  const [version, setVersion] = useState(true);

  return (
    <div>
      <div className="rpwa-panel" style={{ marginBottom: 14 }}>
        <div className="rpwa-panel__title">
          <span>切换统一风格，观察同一位置下的不同呈现</span>
          <span className="rpwa-panel__hint">theme = &quot;{theme}&quot;</span>
        </div>
        <div className="rpwa-seg">
          {THEMES.map((t) => (
            <button
              key={t.value}
              type="button"
              className={`rpwa-seg__btn ${theme === t.value ? 'rpwa-seg__btn--active' : ''}`}
              onClick={() => setTheme(t.value)}
            >
              {t.label} · {t.layout}
            </button>
          ))}
          <button
            type="button"
            className={`rpwa-seg__btn ${version ? 'rpwa-seg__btn--active' : ''}`}
            onClick={() => setVersion((v) => !v)}
          >
            {version ? '显示版本号' : '隐藏版本号'}
          </button>
        </div>
      </div>

      <div className="rpwa-grid-6">
        {POSITIONS.map((p) => (
          <Stage key={p.value} label={p.label} meta={p.value} height={200}>
            <PwaUpdatePrompt
              open
              position={p.value}
              theme={theme}
              lang="zh-CN"
              version={version ? 'v1.1.1' : undefined}
              onUpdate={() => {}}
              onDismiss={() => {}}
            />
          </Stage>
        ))}
      </div>
    </div>
  );
}
