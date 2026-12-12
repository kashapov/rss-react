import type { Units } from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export class WeatherApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

export interface WeatherSnapshot {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface WeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: WeatherSnapshot;
}

interface GeocodingResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
}

function toCelsius(temperature: number, units: Units): number {
  if (units === 'imperial') {
    return ((temperature - 32) * 5) / 9;
  }
  return temperature;
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new WeatherApiError('Weather service is unavailable. Please try again.');
  }
  return (await response.json()) as T;
}

export async function fetchWeatherSnapshot(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherSnapshot> {
  const forecastUrl = new URL(FORECAST_URL);
  forecastUrl.searchParams.set('latitude', String(latitude));
  forecastUrl.searchParams.set('longitude', String(longitude));
  forecastUrl.searchParams.set('current', 'temperature_2m,weather_code');
  forecastUrl.searchParams.set('temperature_unit', units === 'imperial' ? 'fahrenheit' : 'celsius');

  const forecastResponse = await fetch(forecastUrl, { signal });
  const forecastData = await readJson<ForecastResponse>(forecastResponse);
  const current = forecastData.current;

  if (
    !current ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new WeatherApiError('Weather data is missing for this location. Please try again.');
  }

  return {
    tempC: toCelsius(current.temperature_2m, units),
    code: current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherForCity(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const geocodeUrl = new URL(GEOCODING_URL);
  geocodeUrl.searchParams.set('name', city);
  geocodeUrl.searchParams.set('count', '1');
  geocodeUrl.searchParams.set('language', 'en');

  const geocodeResponse = await fetch(geocodeUrl, { signal });
  const geocodeData = await readJson<GeocodingResponse>(geocodeResponse);
  const place = geocodeData.results?.[0];

  if (!place) {
    throw new WeatherApiError(`No location found for "${city}". Check the spelling and try again.`);
  }

  const weather = await fetchWeatherSnapshot(place.latitude, place.longitude, units, signal);

  return {
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    units,
    weather,
  };
}
