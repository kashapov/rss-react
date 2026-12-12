import type { Units } from '../types';

export function formatTemperature(tempC: number, units: Units): string {
  if (units === 'imperial') {
    const fahrenheit = (tempC * 9) / 5 + 32;
    return `${Math.round(fahrenheit)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}
