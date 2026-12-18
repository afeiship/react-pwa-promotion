import { describe, expect, it } from '@rstest/core';
import { copyByLang, CLASS_NAME } from '../src/constants';
import { getCopy, joinClasses, resolveLang } from '../src/utils';

describe('constants', () => {
  it('exposes a stable class name prefix', () => {
    expect(CLASS_NAME).toBe('react-pwa-promotion');
  });

  it('provides copy for both supported languages', () => {
    expect(Object.keys(copyByLang).sort()).toEqual(['en-US', 'zh-CN']);
    expect(copyByLang['zh-CN'].title).toBeTruthy();
    expect(copyByLang['en-US'].title).toBeTruthy();
  });
});

describe('resolveLang', () => {
  it('returns an explicit language unchanged', () => {
    expect(resolveLang('zh-CN')).toBe('zh-CN');
    expect(resolveLang('en-US')).toBe('en-US');
  });

  it('falls back based on navigator.language', () => {
    const saved = navigator.language;
    Object.defineProperty(navigator, 'language', { value: 'zh-TW', configurable: true });
    expect(resolveLang()).toBe('zh-CN');
    Object.defineProperty(navigator, 'language', { value: 'fr-FR', configurable: true });
    expect(resolveLang()).toBe('en-US');
    Object.defineProperty(navigator, 'language', { value: saved, configurable: true });
  });
});

describe('getCopy', () => {
  it('returns the copy bundle for a language', () => {
    expect(getCopy('zh-CN')).toEqual(copyByLang['zh-CN']);
    expect(getCopy('en-US')).toEqual(copyByLang['en-US']);
  });
});

describe('joinClasses', () => {
  it('joins truthy class names and drops falsy values', () => {
    expect(joinClasses('a', false, 'b', undefined, 'c')).toBe('a b c');
  });

  it('returns an empty string when nothing is truthy', () => {
    expect(joinClasses(false, undefined)).toBe('');
  });
});
