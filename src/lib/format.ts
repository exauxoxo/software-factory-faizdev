const weekdayShort = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' })
const weekdayLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export const parseDay = (date: string) => new Date(`${date}T00:00`)

export const isoDate = (iso: string) => iso.slice(0, 10)

export const clock = (iso: string) => iso.slice(11, 16)

export const shortWeekday = (date: string) => weekdayShort.format(parseDay(date))
export const longDate = (date: string) => capitalize(weekdayLong.format(parseDay(date)))
export const shortDate = (date: string) => dayMonth.format(parseDay(date))

export const isSameDay = (iso: string, date: string) => iso.startsWith(date)

export function shiftDate(date: string, days: number): string {
  const next = parseDay(date)
  next.setDate(next.getDate() + days)
  return next.toISOString().slice(0, 10)
}
