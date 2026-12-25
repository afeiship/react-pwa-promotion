import type { ReactNode } from 'react';

export interface StageProps {
  children: ReactNode;
  label?: string;
  meta?: string;
  height?: number;
  className?: string;
  /** 舞台中心提示文案，例如「提示位于视野外」 */
  hint?: string;
}

/**
 * 迷你视口舞台：通过 transform 把内部 position:fixed 的提示限制在舞台中，
 * 从而可以在同一页面安全、并排地展示多个位置与主题组合。
 */
export default function Stage({
  children,
  label,
  meta,
  height = 230,
  className = '',
  hint
}: StageProps) {
  return (
    <div className={`rpwa-frame ${className}`.trim()}>
      {(label || meta) && (
        <div className="rpwa-frame__bar">
          <span className="rpwa-frame__label">{label}</span>
          {meta && <code className="rpwa-frame__meta">{meta}</code>}
        </div>
      )}
      <div className="rpwa-stage" style={{ height }}>
        <div className="rpwa-stage__dots" aria-hidden="true" />
        {hint && <div className="rpwa-stage__center">{hint}</div>}
        {children}
      </div>
    </div>
  );
}
