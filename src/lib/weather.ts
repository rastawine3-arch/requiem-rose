import type { City } from '../data/content'

export interface Weather {
  cityName: string
  label: string
  temp: number
  max: number
  min: number
  offline: boolean
}

const CACHE_KEY = 'requiem-rose-weather'

export function weatherLabel(code: number): string {
  if (code === 0) return '快晴'
  if (code === 1) return '晴れ'
  if (code === 2) return '薄曇'
  if (code === 3) return 'くもり'
  if (code === 45 || code === 48) return '霧'
  if (code >= 51 && code <= 57) return '霧雨'
  if (code >= 61 && code <= 67) return '雨'
  if (code >= 71 && code <= 77) return '雪'
  if (code >= 80 && code <= 82) return 'にわか雨'
  if (code >= 85 && code <= 86) return 'にわか雪'
  if (code >= 95) return '雷'
  return 'くもり'
}

export function fallbackWeather(city: City): Weather {
  return { cityName: city.name, label: 'くもり', temp: 10, max: 10, min: 6, offline: true }
}

export function weatherLine(weather: Weather): string {
  const temp = Math.round(weather.temp)
  const max = Math.round(weather.max)
  const min = Math.round(weather.min)
  return `${weather.cityName} ${weather.label} ${temp}℃ ${max}°/${min}°`
}

interface CacheEntry {
  lat: number
  lon: number
  weather: Weather
}

export function readWeatherCache(city: City): Weather | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as CacheEntry
    if (Math.abs(saved.lat - city.lat) > 0.2 || Math.abs(saved.lon - city.lon) > 0.2) return null
    return saved.weather
  } catch {
    return null
  }
}

export async function fetchWeather(city: City): Promise<Weather> {
  const cached = readWeatherCache(city)
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.set('latitude', String(city.lat))
    url.searchParams.set('longitude', String(city.lon))
    url.searchParams.set('current', 'temperature_2m,weather_code')
    url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min')
    url.searchParams.set('timezone', 'Asia/Tokyo')
    url.searchParams.set('forecast_days', '1')
    const response = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('weather')
    const data = await response.json() as {
      current?: { temperature_2m?: number, weather_code?: number }
      daily?: { temperature_2m_max?: number[], temperature_2m_min?: number[] }
    }
    const temp = data.current?.temperature_2m
    const code = data.current?.weather_code
    const max = data.daily?.temperature_2m_max?.[0]
    const min = data.daily?.temperature_2m_min?.[0]
    if (temp === undefined || code === undefined || max === undefined || min === undefined) throw new Error('shape')
    const weather: Weather = {
      cityName: city.name,
      label: weatherLabel(code),
      temp,
      max,
      min,
      offline: false,
    }
    const entry: CacheEntry = { lat: city.lat, lon: city.lon, weather }
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry))
    return weather
  } catch {
    if (cached) return { ...cached, offline: true }
    return fallbackWeather(city)
  }
}

export async function searchCities(query: string): Promise<City[]> {
  const name = query.trim()
  if (!name) return []
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', name)
  url.searchParams.set('count', '5')
  url.searchParams.set('language', 'ja')
  url.searchParams.set('format', 'json')
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error('geocode')
  const data = await response.json() as {
    results?: { name: string, latitude: number, longitude: number }[]
  }
  return (data.results ?? []).map((row) => ({
    name: row.name,
    lat: row.latitude,
    lon: row.longitude,
  }))
}
