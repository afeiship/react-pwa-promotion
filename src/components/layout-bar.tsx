/** 横条布局（toast）：圆角方形图标 + 标题/副行 + 蓝色更新按钮 + 右上角关闭。
 *  更新中图标与按钮原地换成转圈，尺寸不变，避免布局跳动。
 *  副行只在传了 version 时出现。 */

import type { UpdateCopy } from '../constants';
import { CLASS_NAME } from '../constants';
import { joinClasses } from '../utils';
import { ArrowUpIcon, CloseIcon, RefreshIcon } from './icons';

interface Props {
  copy: UpdateCopy;
  version?: string;
  closeLabel: string;
  updating: boolean;
  onDismiss: () => void;
  onUpdate: () => void;
}

export default function BarLayout({
  copy,
  version,
  closeLabel,
  updating,
  onDismiss,
  onUpdate
}: Props) {
  return (
    <>
      <div className={`${CLASS_NAME}__icon`} aria-hidden="true">
        {updating ? <RefreshIcon spinning size={20} /> : <ArrowUpIcon size={18} />}
      </div>
      <div className={`${CLASS_NAME}__body`}>
        <div className={`${CLASS_NAME}__title`}>{copy.title}</div>
        {version && <div className={`${CLASS_NAME}__meta`}>{version}</div>}
      </div>
      <button
        type="button"
        className={joinClasses(
          `${CLASS_NAME}__btn`,
          `${CLASS_NAME}__btn--primary`,
          updating && `${CLASS_NAME}__btn--loading`
        )}
        disabled={updating}
        aria-busy={updating}
        onClick={onUpdate}>
        {updating && <RefreshIcon spinning />}
        <span className={`${CLASS_NAME}__btn-text`}>{copy.updateShort ?? copy.update}</span>
      </button>
      <button
        type="button"
        className={`${CLASS_NAME}__close`}
        aria-label={closeLabel}
        onClick={onDismiss}>
        <CloseIcon size={13} />
      </button>
    </>
  );
}
