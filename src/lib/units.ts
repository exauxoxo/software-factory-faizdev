export type TempUnit = 'c' | 'f'
export type WindUnit = 'kmh' | 'mph'

export interface Units {
  temp: TempUnit
  wind: WindUnit
}

export const DEFAULT_UNITS: Units = { temp: 'c', wind: 'kmh' }

export const toTemp = (celsius: number, unit: TempUnit) => (unit === 'f' ? (celsius * 9) / 5 + 32 : celsius)

export const toWind = (kmh: number, unit: WindUnit) => (unit === 'mph' ? kmh * 0.621371 : kmh)

export const tempLabel = (unit: TempUnit) => (unit === 'f' ? '°F' : '°C')
export const windLabel = (unit: WindUnit) => (unit === 'mph' ? 'mph' : 'km/h')

export function formatTemp(celsius: number, units: Units, withUnit = true): string {
  return `${Math.round(toTemp(celsius, units.temp))}${withUnit ? tempLabel(units.temp) : '°'}`
}

export function formatWind(kmh: number, units: Units): string {
  return `${Math.round(toWind(kmh, units.wind))} ${windLabel(units.wind)}`
}
