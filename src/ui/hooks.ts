import { useEffect, useState } from 'react'
import type { City } from '../data/content'
import { jstNow, type Jst } from '../lib/time'
import { fallbackWeather, fetchWeather, readWeatherCache, type Weather } from '../lib/weather'

export function useJstClock(intervalMs = 1000): Jst {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return jstNow(now)
}

export function useWeatherState(city: City): Weather {
  const [weather, setWeather] = useState<Weather>(() => readWeatherCache(city) ?? fallbackWeather(city))
  useEffect(() => {
    let stop = false
    setWeather(readWeatherCache(city) ?? fallbackWeather(city))
    fetchWeather(city).then((next) => {
      if (!stop) setWeather(next)
    })
    return () => {
      stop = true
    }
  }, [city.lat, city.lon, city.name])
  return weather
}

export function useJaVoices(): { count: number, ready: boolean, supported: boolean } {
  const [count, setCount] = useState(0)
  const [ready, setReady] = useState(false)
  const [supported, setSupported] = useState(true)
  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false)
      setReady(true)
      return
    }
    const load = () => {
      const voices = window.speechSynthesis.getVoices().filter((voice) => /^ja([-_]|$)/i.test(voice.lang))
      setCount(voices.length)
      setReady(true)
    }
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    const timer = window.setTimeout(load, 700)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load)
      window.clearTimeout(timer)
    }
  }, [])
  return { count, ready, supported }
}
