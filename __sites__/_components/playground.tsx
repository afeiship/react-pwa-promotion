import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import PwaUpdatePrompt from '@jswork/react-pwa-promotion';
import type { PwaUpdateLang, PwaUpdatePosition, PwaUpdateTheme } from '@jswork/react-pwa-promotion';
import Stage from './stage';
import { LANGS, POSITIONS, SKIN_RECIPES, THEMES, skinCss } from './presets';

type CustomPos = { top?: number; right?: number; bottom?: number; left?: number };

const COMBOS: { label: string; position: PwaUpdatePosition; theme: PwaUpdateTheme; recipe: string }[] = [
  { label: '右上 · 微云', position: 'top-right', theme: 'weiyun', recipe: 'none' },
  { label: '底部居中 · Toast', position: 'bottom-center', theme: 'toast', recipe: 'none' },
  { label: '左下 · 紧凑', position: 'bottom-left', theme: 'default', recipe: 'indigo' },
  { label: '右下 · 暗夜', position: 'bottom-right', theme: 'weiyun', recipe: 'night' }
];

const PAD_CELLS: (PwaUpdatePosition | null)[] = [
  'top-left',
  'top-center',
  'top-right',
  null,
  null,
  null,
  'bottom-left',
  'bottom-center',
  'bottom-right'
];

const now = () => new Date().toLocaleTimeString('zh-CN', { hour12: false });

export default function Playground() {
  const [positionMode, setPositionMode] = useState<'preset' | 'custom'>('preset');
  const [preset, setPreset] = useState<PwaUpdatePosition>('top-right');
  const [custom, setCustom] = useState<CustomPos>({ right: 24, bottom: 24 });
  const [theme, setTheme] = useState<PwaUpdateTheme>('weiyun');
  const [lang, setLang] = useState<PwaUpdateLang>('zh-CN');
  const [version, setVersion] = useState('v1.2.0');
  const [showVersion, setShowVersion] = useState(true);
  const [open, setOpen] = useState(true);
  const [recipeId, setRecipeId] = useState('none');
  const [accent, setAccent] = useState('#6366f1');
  const [useAccent, setUseAccent] = useState(false);
  const [radius, setRadius] = useState(12);
  const [useRadius, setUseRadius] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [events, setEvents] = useState<string[]>([]);

  const position = positionMode === 'preset' ? preset : (custom as CSSProperties);
  const recipe = SKIN_RECIPES.find((r) => r.id === recipeId) ?? SKIN_RECIPES[0];

  const skinVars = useMemo(() => {
    return {
      ...recipe.vars,
      ...(useAccent ? { '--rpwa-accent': accent, '--rpwa-progress-bg': accent } : {}),
      ...(useRadius ? { '--rpwa-radius': `${radius}px` } : {})
    };
  }, [recipe.vars, useAccent, accent, useRadius, radius]);

  const hasSkin = Object.keys(skinVars).length > 0;

  const code = useMemo(() => {
    const posLine =
      positionMode === 'preset'
        ? `      position="${preset}"`
        : `      position={${JSON.stringify(custom)}}`;
    const lines = [
      "import PwaUpdatePrompt from '@jswork/react-pwa-promotion';",
      "import '@jswork/react-pwa-promotion/style.css';",
      '',
      'export default function App() {',
      '  return (',
      '    <PwaUpdatePrompt',
      `      open={${open}}`,
      posLine,
      `      theme="${theme}"`,
      `      lang="${lang}"`,
      ...(showVersion && version ? [`      version="${version}"`] : []),
      ...(hasSkin ? ['      className="rpwa-skin"'] : []),
      '      onUpdate={() => window.location.reload()}',
      '      onDismiss={() => {}}',
      '    />',
      '  );',
      '}'
    ];
    const css = skinCss(skinVars);
    return css ? `${lines.join('\n')}\n\n/* 自定义皮肤 */\n${css}` : lines.join('\n');
  }, [positionMode, preset, custom, theme, lang, version, showVersion, open, hasSkin, skinVars]);

  const log = (name: string) => {
    setEvents((prev) => [`${now()}  ${name}`, ...prev].slice(0, 6));
  };

  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const applyCombo = (combo: (typeof COMBOS)[number]) => {
    setPositionMode('preset');
    setPreset(combo.position);
    setTheme(combo.theme);
    setRecipeId(combo.recipe);
    setOpen(true);
    setReplayKey((k) => k + 1);
  };

  const setCustomAxis = (key: keyof CustomPos, value: number) => {
    setCustom((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div>
      <div className="rpwa-section">
        <span className="rpwa-section__kicker">Quick combos</span>
        <h2 className="rpwa-section__title">一键组合</h2>
        <p className="rpwa-section__desc">位置与风格是两个正交维度，任意组合即可产生不同的呈现效果。</p>
      </div>
      <div className="rpwa-seg" style={{ marginBottom: 18 }}>
        {COMBOS.map((combo) => (
          <button
            key={combo.label}
            type="button"
            className="rpwa-btn rpwa-btn--sm"
            onClick={() => applyCombo(combo)}
          >
            {combo.label}
          </button>
        ))}
      </div>

      <div className="rpwa-layout">
        <div>
          <Stage
            label="实时预览"
            meta={`${positionMode === 'preset' ? preset : 'custom'} · ${theme}${hasSkin ? ' · skin' : ''}`}
            height={290}
            hint="拖动右侧控件，或点击提示中的按钮查看回调"
          >
            {hasSkin && <style>{skinCss(skinVars)}</style>}
            <PwaUpdatePrompt
              key={replayKey}
              open={open}
              position={position}
              theme={theme}
              lang={lang}
              version={showVersion ? version : undefined}
              className={hasSkin ? 'rpwa-skin' : undefined}
              onUpdate={() => log('onUpdate()')}
              onDismiss={() => {
                log('onDismiss()');
                setOpen(false);
              }}
            />
          </Stage>

          <div className="rpwa-panel" style={{ marginTop: 14 }}>
            <div className="rpwa-panel__title">
              <span>事件回调</span>
              <span className="rpwa-panel__hint">点击提示中的按钮测试</span>
            </div>
            <div className="rpwa-log">
              {events.length ? (
                events.map((line, i) => (
                  <div key={`${line}-${i}`} className="rpwa-log__item">
                    <span className="rpwa-log__time">{line.slice(0, 8)}</span>
                    {line.slice(9)}
                  </div>
                ))
              ) : (
                <div>等待事件…</div>
              )}
            </div>
          </div>

          <div className="rpwa-code" style={{ marginTop: 14 }}>
            <div className="rpwa-code__bar">
              <span>生成代码 · App.tsx</span>
              <button type="button" className="rpwa-code__copy" onClick={copy}>
                {copied ? '已复制' : '复制代码'}
              </button>
            </div>
            <pre>
              <code>{code}</code>
            </pre>
          </div>
        </div>

        <div>
          <div className="rpwa-panel">
            <div className="rpwa-panel__title">
              <span>1. 位置 position</span>
              <span className="rpwa-panel__hint">定位层</span>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>模式</span>
                <span className="rpwa-control__value">
                  {positionMode === 'preset' ? '预设类名' : 'CSSProperties'}
                </span>
              </div>
              <div className="rpwa-seg">
                <button
                  type="button"
                  className={`rpwa-seg__btn ${positionMode === 'preset' ? 'rpwa-seg__btn--active' : ''}`}
                  onClick={() => setPositionMode('preset')}
                >
                  六个预设
                </button>
                <button
                  type="button"
                  className={`rpwa-seg__btn ${positionMode === 'custom' ? 'rpwa-seg__btn--active' : ''}`}
                  onClick={() => setPositionMode('custom')}
                >
                  自定义坐标
                </button>
              </div>
            </div>

            {positionMode === 'preset' ? (
              <div className="rpwa-control">
                <div className="rpwa-control__label">
                  <span>九宫格定位</span>
                  <span className="rpwa-control__value">{preset}</span>
                </div>
                <div className="rpwa-pad">
                  {PAD_CELLS.map((cell, i) =>
                    cell ? (
                      <button
                        key={cell}
                        type="button"
                        className={`rpwa-pad__cell ${preset === cell ? 'rpwa-pad__cell--active' : ''}`}
                        onClick={() => {
                          setPreset(cell);
                          setReplayKey((k) => k + 1);
                        }}
                      >
                        {POSITIONS.find((p) => p.value === cell)?.label}
                      </button>
                    ) : (
                      <button
                        key={`empty-${i}`}
                        type="button"
                        className="rpwa-pad__cell"
                        disabled
                      >
                        {i === 4 ? '视口区域' : ''}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="rpwa-control">
                <div className="rpwa-control__label">
                  <span>锚点偏移（px）</span>
                  <span className="rpwa-control__value">fixed</span>
                </div>
                <div className="rpwa-colors">
                  {(['top', 'right', 'bottom', 'left'] as const).map((axis) => (
                    <label key={axis} className="rpwa-color">
                      <span style={{ width: 36 }}>{axis}</span>
                      <input
                        type="number"
                        className="rpwa-field__input rpwa-field__number"
                        value={custom[axis] ?? ''}
                        placeholder="auto"
                        onChange={(e) =>
                          setCustomAxis(
                            axis,
                            e.target.value === '' ? undefined : Number(e.target.value)
                          )
                        }
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="rpwa-panel">
            <div className="rpwa-panel__title">
              <span>2. 风格 theme</span>
              <span className="rpwa-panel__hint">表现层</span>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>内置主题</span>
                <span className="rpwa-control__value">{theme}</span>
              </div>
              <div className="rpwa-seg">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    className={`rpwa-seg__btn ${theme === t.value ? 'rpwa-seg__btn--active' : ''}`}
                    onClick={() => setTheme(t.value)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>皮肤配方（--rpwa-*）</span>
                <span className="rpwa-panel__hint">叠加在主题之上</span>
              </div>
              <div className="rpwa-swatches">
                {SKIN_RECIPES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`rpwa-swatch ${recipeId === r.id ? 'rpwa-swatch--active' : ''}`}
                    onClick={() => setRecipeId(r.id)}
                  >
                    <span className="rpwa-swatch__dot" style={{ background: r.dot }} />
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>细粒度覆盖</span>
              </div>
              <div className="rpwa-colors">
                <label className="rpwa-color">
                  <input
                    type="checkbox"
                    checked={useAccent}
                    onChange={(e) => setUseAccent(e.target.checked)}
                  />
                  <span>强调色</span>
                  <input
                    type="color"
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                  />
                </label>
                <label className="rpwa-color">
                  <input
                    type="checkbox"
                    checked={useRadius}
                    onChange={(e) => setUseRadius(e.target.checked)}
                  />
                  <span>圆角 {radius}px</span>
                  <input
                    type="range"
                    className="rpwa-range"
                    min={0}
                    max={24}
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rpwa-panel">
            <div className="rpwa-panel__title">
              <span>3. 文案与状态</span>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>语言 lang</span>
              </div>
              <div className="rpwa-seg">
                {LANGS.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    className={`rpwa-seg__btn ${lang === l.value ? 'rpwa-seg__btn--active' : ''}`}
                    onClick={() => setLang(l.value)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-control__label">
                <span>版本号 version</span>
              </div>
              <div className="rpwa-field">
                <label className="rpwa-switch">
                  <input
                    type="checkbox"
                    checked={showVersion}
                    onChange={(e) => setShowVersion(e.target.checked)}
                  />
                </label>
                <input
                  className="rpwa-field__input"
                  value={version}
                  disabled={!showVersion}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="如 v1.2.0"
                />
              </div>
            </div>
            <div className="rpwa-control">
              <div className="rpwa-seg">
                <button
                  type="button"
                  className={`rpwa-seg__btn ${open ? 'rpwa-seg__btn--active' : ''}`}
                  onClick={() => setOpen((v) => !v)}
                >
                  {open ? '显示中 · 点击隐藏' : '已隐藏 · 点击显示'}
                </button>
                <button
                  type="button"
                  className="rpwa-seg__btn"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  重播动画
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
