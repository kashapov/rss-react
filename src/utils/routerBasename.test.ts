import { afterEach, describe, expect, it, vi } from 'vitest';

describe('getRouterBasename', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('returns undefined for the Vite default base', async () => {
    vi.stubEnv('BASE_URL', '/');
    const { getRouterBasename } = await import('./routerBasename.ts');
    expect(getRouterBasename()).toBeUndefined();
  });

  it('strips the trailing slash for deployed module bases', async () => {
    vi.stubEnv('BASE_URL', '/rss-react/routing/');
    const { getRouterBasename } = await import('./routerBasename.ts');
    expect(getRouterBasename()).toBe('/rss-react/routing');
  });
});
