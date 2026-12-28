import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from '@rstest/core';

const readStyle = (file: string) =>
  readFileSync(resolve(__dirname, '../src/styles', file), 'utf8');

describe('position styles', () => {
  it('centers via margin auto instead of left: 50% + translateX(-50%)', () => {
    const base = readStyle('base.scss');
    expect(base).toContain('margin-inline: auto');
    expect(base).not.toContain('left: 50%');
    expect(base).not.toContain('translateX(-50%)');
  });

  it('sizes the toast bar by content so centered layouts never clip actions', () => {
    const toast = readStyle('toast.scss');
    expect(toast).toContain('width: fit-content');
    expect(toast).toContain('max-width: calc(100% - 24px)');
  });
});

describe('toast single style', () => {
  const toast = () => readStyle('toast.scss');

  it('defines only one toast theme without light/dark variants', () => {
    const block = toast();
    expect(block).toContain('.#{$p}--toast {');
    expect(block).not.toContain('toast-dark');
    expect(block).not.toContain('toast-light');
  });

  it('trims spacing and icon size on narrow screens', () => {
    const block = toast().slice(toast().indexOf('@media (max-width: 359px)'));
    expect(block).toContain('width: 38px');
    expect(block).not.toContain('flex-direction: column');
  });
});
