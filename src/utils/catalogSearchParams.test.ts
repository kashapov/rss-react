import { describe, expect, it } from 'vitest';
import { buildCatalogSearch, parsePageParam } from './catalogSearchParams.ts';

describe('catalogSearchParams', () => {
  it('always includes page and omits empty search', () => {
    expect(buildCatalogSearch(2, '')).toBe('page=2');
    expect(buildCatalogSearch(1, '  rick ')).toBe('page=1&search=rick');
  });

  it('parses page safely', () => {
    expect(parsePageParam(null)).toBe(1);
    expect(parsePageParam('3')).toBe(3);
    expect(parsePageParam('0')).toBe(1);
    expect(parsePageParam('nope')).toBe(1);
  });
});
