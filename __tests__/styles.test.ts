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

describe('toast narrow layout', () => {
  const narrow = () => {
    const toast = readStyle('toast.scss');
    return toast.slice(toast.indexOf('@media (max-width: 639px)'));
  };

  it('uses a two-row grid instead of stacking every child in a column', () => {
    const block = narrow();
    expect(block).toContain('grid-template-areas');
    expect(block).not.toContain('flex-direction: column');
    expect(block).toContain('"icon label close"');
    expect(block).toContain('"btn btn btn"');
  });

  it('takes the available width instead of shrink-to-fit so the card is not squeezed', () => {
    const block = narrow();
    expect(block).toContain('width: min(calc(100% - 32px), 420px)');
    expect(block).toContain('white-space: normal');
  });
});
