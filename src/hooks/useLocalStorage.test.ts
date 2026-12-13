import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test:use-local-storage';

describe('useLocalStorage', () => {
  afterEach(() => {
    window.localStorage.removeItem(KEY);
  });

  it('reads the fallback when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, ['fallback']));
    expect(result.current.initialValue).toEqual(['fallback']);
  });

  it('reads an existing value from localStorage', () => {
    window.localStorage.setItem(KEY, JSON.stringify(['stored']));
    const { result } = renderHook(() => useLocalStorage(KEY, ['fallback']));
    expect(result.current.initialValue).toEqual(['stored']);
  });

  it('persists values through persist()', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, []));
    result.current.persist(['Berlin']);
    expect(window.localStorage.getItem(KEY)).toBe(JSON.stringify(['Berlin']));
  });
});
