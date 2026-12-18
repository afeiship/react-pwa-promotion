import { afterEach, expect } from '@rstest/core';
import * as jestDomMatchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';

expect.extend(jestDomMatchers);

// rstest 不像 jest 那样自动注入全局 afterEach，@testing-library 的自动清理不会生效
afterEach(() => {
  cleanup();
});
