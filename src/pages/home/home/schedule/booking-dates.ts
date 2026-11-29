const IS_DEZEMBRO = true

const YEAR_END_CLOSED_DATES = new Set([
  '2026-12-24',
  '2026-12-25',
  '2026-12-30',
  '2026-12-31',
  '2027-01-01',
  '2027-01-02'
])

const YEAR_END_OPEN_DATES = new Set([
  '2026-12-19',
  '2026-12-20',
  '2026-12-21',
  '2026-12-26',
  '2026-12-27',
  '2026-12-28'
])

const dateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isClosedBookingDate(date: Date) {
  const key = dateKey(date)

  if (IS_DEZEMBRO && YEAR_END_CLOSED_DATES.has(key)) return true
  if (IS_DEZEMBRO && YEAR_END_OPEN_DATES.has(key)) return false

  return date.getDay() === 0 || date.getDay() === 1
}

export function getMaxBookingDate() {
  const today = new Date()
  const defaultMaxDate = new Date(today)
  defaultMaxDate.setDate(today.getDate() + 30)
  const specialMaxDate = IS_DEZEMBRO ? new Date(2027, 0, 2) : defaultMaxDate
  return defaultMaxDate > specialMaxDate ? defaultMaxDate : specialMaxDate
}

export function listBookingDates() {
  const dates: Date[] = []
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)
  const max = getMaxBookingDate()
  max.setHours(23, 59, 59, 999)

  while (cursor <= max) {
    dates.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }

  return dates
}
