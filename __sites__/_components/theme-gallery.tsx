import { useState } from 'react';
import PwaUpdatePrompt from '@jswork/react-pwa-promotion';
import type { PwaUpdatePosition, PwaUpdateTheme } from '@jswork/react-pwa-promotion';
import Stage from './stage';
import { POSITIONS, SKIN_RECIPES, THEMES, skinCss } from './presets';

const NIGHT_RECIPE = SKIN_RECIPES.find((r) => r.id === 'night') ?? SKIN_RECIPES[0];

/** 三套主题 + 自定义皮肤（2×2）× 任一位置的并排对比，以及 --rpwa-* 皮肤配方实时预览 */
export default function ThemeGallery() {
  const [position, setPosition] = useState<PwaUpdatePosition>('bottom-right');
  const [recipeId, setRecipeId] = useState('none');
  const [lang, setLang] = useState<'zh-CN' | 'en-US'>('zh-CN');

  const recipe = SKIN_RECIPES.find((r) => r.id === recipeId) ?? SKIN_RECIPES[0];
  const hasSkin = Object.keys(recipe.vars).length > 0;

  return (
    <div>
      <div className="rpwa-panel" style={{ marginBottom: 14 }}>
        <div className="rpwa-panel__title">
          <span>统一位置，对比三套主题与自定义皮肤</span>
          <span className="rpwa-panel__hint">position = &quot;{position}&quot;</span>
        </div>
        <div className="rpwa-seg">
          {POSITIONS.map((p) => (
            <button
              key={p.value}
              type="button"
              className={`rpwa-seg__btn ${position === p.value ? 'rpwa-seg__btn--active' : ''}`}
              onClick={() => setPosition(p.value)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2×2 舞台：更宽的视口保证 weiyun 与 toast 不被裁切，位置变化清晰可见 */}
      <div className="rpwa-grid-2">
        {THEMES.map((t) => (
          <Stage key={t.value} label={t.label} meta={t.layout} height={225}>
            <PwaUpdatePrompt
              open
              position={position}
              theme={t.value as PwaUpdateTheme}
              lang={lang}
              version="v1.1.1"
              onUpdate={() => {}}
              onDismiss={() => {}}
            />
          </Stage>
        ))}
        <Stage label="custom · 暗夜皮肤" meta="skin" height={225}>
          <style>{skinCss(NIGHT_RECIPE.vars, 'rpwa-skin-night')}</style>
          <PwaUpdatePrompt
            open
            position={position}
            theme="weiyun"
            lang={lang}
            version="v1.1.1"
            className="rpwa-skin-night"
            onUpdate={() => {}}
            onDismiss={() => {}}
          />
        </Stage>
      </div>

      <div className="rpwa-section">
        <span className="rpwa-section__kicker">CSS Variables</span>
        <h3 className="rpwa-section__title">不新增主题，也能换肤</h3>
        <p className="rpwa-section__desc">
          通过 <span className="rpwa-inline-code">className</span> 覆盖 <span className="rpwa-inline-code">--rpwa-*</span>{' '}
          变量，双类选择器优先级高于主题单类选择器，因此对 default / weiyun / toast 均生效。
        </p>
      </div>

      <div className="rpwa-panel" style={{ marginBottom: 14 }}>
        <div className="rpwa-panel__title">
          <span>选择皮肤配方</span>
          <span className="rpwa-panel__hint">叠加在 weiyun 主题上</span>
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
        <div className="rpwa-seg" style={{ marginTop: 12 }}>
          <button
            type="button"
            className={`rpwa-seg__btn ${lang === 'zh-CN' ? 'rpwa-seg__btn--active' : ''}`}
            onClick={() => setLang('zh-CN')}
          >
            简体中文
          </button>
          <button
            type="button"
            className={`rpwa-seg__btn ${lang === 'en-US' ? 'rpwa-seg__btn--active' : ''}`}
            onClick={() => setLang('en-US')}
          >
            English
          </button>
        </div>
      </div>

      <Stage label="皮肤预览" meta={recipe.label} height={230}>
        {hasSkin && <style>{skinCss(recipe.vars)}</style>}
        <PwaUpdatePrompt
          key={recipeId}
          open
          position="bottom-right"
          theme="weiyun"
          lang={lang}
          version="v1.1.1"
          className={hasSkin ? 'rpwa-skin' : undefined}
          onUpdate={() => {}}
          onDismiss={() => {}}
        />
      </Stage>

      {hasSkin && (
        <div className="rpwa-code" style={{ marginTop: 14 }}>
          <div className="rpwa-code__bar">
            <span>自定义皮肤 CSS</span>
          </div>
          <pre>
            <code>{skinCss(recipe.vars)}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
