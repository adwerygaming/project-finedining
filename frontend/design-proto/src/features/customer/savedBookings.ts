const key = 'ruang-rasa:guest-bookings:v1'

export function savedBookingIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch { return [] }
}

export function rememberBooking(id: string) {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set([...savedBookingIds(), id])]))
    return true
  } catch { return false }
}
