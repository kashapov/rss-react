import { describe, expect, it } from 'vitest';
import { formatTemperature } from './temperature';

describe('formatTemperature', () => {
  it('formats metric temperatures in Celsius', () => {
    expect(formatTemperature(20.4, 'metric')).toBe('20°C');
  });

  it('formats imperial temperatures in Fahrenheit', () => {
    expect(formatTemperature(20, 'imperial')).toBe('68°F');
  });
});
