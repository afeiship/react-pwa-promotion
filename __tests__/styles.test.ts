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
    expect(toast).toContain('max-width: calc(100% - 32px)');
  });
});
