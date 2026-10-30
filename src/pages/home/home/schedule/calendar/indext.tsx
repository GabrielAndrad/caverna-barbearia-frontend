import React, { useEffect, useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { getMaxBookingDate, isClosedBookingDate } from '../booking-dates'
import './index.scss'

interface Iprops {
  value?: Date | null
  selectDate: (date: Date) => void
}

const startOfToday = () => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

const endOfMaxBookingDate = () => {
  const maxDate = getMaxBookingDate()
  maxDate.setHours(23, 59, 59, 999)
  return maxDate
}

const CalendarDate: React.FunctionComponent<Iprops> = ({
  value,
  selectDate
}) => {
  const [activeStartDate, setActiveStartDate] = useState<Date>(value || startOfToday())

  useEffect(() => {
    if (value) setActiveStartDate(value)
  }, [value])

  return (
    <div className="data-container">
      <Calendar
        onChange={(nextValue) => {
          if (nextValue instanceof Date) selectDate(nextValue)
        }}
        value={value || null}
        activeStartDate={activeStartDate}
        onActiveStartDateChange={({ activeStartDate: nextStart }) => {
          if (nextStart) setActiveStartDate(nextStart)
        }}
        minDate={startOfToday()}
        maxDate={endOfMaxBookingDate()}
        minDetail="month"
        maxDetail="month"
        prev2Label={null}
        next2Label={null}
        locale="pt-BR"
        formatShortWeekday={(_locale, date) => 'DSTQQSS'[date.getDay()]}
        tileDisabled={({ date }) => isClosedBookingDate(date)}
      />
    </div>
  )
}

export default CalendarDate
