import { describe, expect, it } from '@rstest/core';
import { fireEvent, render, screen } from '@testing-library/react';
import PwaUpdatePrompt from '../src';

describe('PwaUpdatePrompt', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<PwaUpdatePrompt open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the dialog with default zh-CN copy when open', () => {
    render(<PwaUpdatePrompt open lang="zh-CN" />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('新版本已就绪')).toBeInTheDocument();
    expect(screen.getByText('重启完成更新')).toBeInTheDocument();
  });

  it('uses en-US copy when requested', () => {
    render(<PwaUpdatePrompt open lang="en-US" />);
    expect(screen.getByText('New version ready')).toBeInTheDocument();
    expect(screen.getByText('Restart to update')).toBeInTheDocument();
  });

  it('shows a version badge when provided', () => {
    render(<PwaUpdatePrompt open lang="zh-CN" version="v2.0.0" />);
    expect(screen.getByText('v2.0.0')).toBeInTheDocument();
  });

  it('calls onUpdate when the update button is clicked', () => {
    // `rs` 是 Rstest 运行时注入的全局 mock 工具，不从包里 import。
    const onUpdate = rs.fn();
    render(<PwaUpdatePrompt open lang="zh-CN" onUpdate={onUpdate} />);
    fireEvent.click(screen.getByText('重启完成更新'));
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it('renders a close button and calls onDismiss for every built-in theme', () => {
    for (const theme of ['default', 'weiyun', 'toast'] as const) {
      const onDismiss = rs.fn();
      const { unmount } = render(
        <PwaUpdatePrompt open lang="zh-CN" theme={theme} onDismiss={onDismiss} />
      );
      fireEvent.click(screen.getByLabelText('关闭'));
      expect(onDismiss).toHaveBeenCalledTimes(1);
      unmount();
    }
  });
});
