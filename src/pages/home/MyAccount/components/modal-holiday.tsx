import React, { useState } from 'react'
import { getHoursByDate, saveholiday } from '../../../../services/schedule-service'

interface IProps {
  setModalHolidays: (open) => void,
}
const ModalHoliday: React.FunctionComponent<IProps> = ({
  setModalHolidays
}) => {
  const [dateHoliday, setDateHoliday] = useState('')
  const [rangeHoliday, setRangeHoliday] = useState({ inicio: '09:00:00', fim: '18:00:00' })
  const [hours, setHours] = useState([])

  return (
    <div className="modal-confirm-range">
      <span>Selecione uma data para marcar como folga.</span>
      <label>
        Data
        <input
          onChange={(event: any) => {
            getHoursByDate(event.target.value)
              .subscribe((response) => {
                setHours(response)
              })
            setDateHoliday(event.target.value)
          }}
          type="date"
          className="input-text"
          value={dateHoliday}
        />
      </label>
      <div className="range">
        <span>Selecione um período deste dia.</span>
        <div className="range-inputs">
          <label>
            Início
            <select
              value={rangeHoliday.inicio}
              onChange={(event: any) => setRangeHoliday({ ...rangeHoliday, inicio: event.target.value })}
              className="input-text"
            >
              {hours.map((el) => (
                <option key={`inicio-${el.value}`} value={el.value}>{el.value}</option>
              ))}
              <option value="18:00:00">18:00:00</option>
            </select>
          </label>
          <label>
            Fim
            <select
              onChange={(event: any) => setRangeHoliday({ ...rangeHoliday, fim: event.target.value })}
              value={rangeHoliday.fim}
              className="input-text"
            >
              {hours.map((el) => (
                <option key={`fim-${el.value}`} value={el.value}>{el.value}</option>
              ))}
              <option value="18:00:00">18:00:00</option>
            </select>
          </label>
        </div>
      </div>
      <div className="modal-confirm-buttons">
        <button type="button" onClick={() => setModalHolidays(false)}>Cancelar</button>
        <button
          type="button"
          onClick={() => {
            saveholiday({
              inicio: rangeHoliday.inicio,
              fim: rangeHoliday.fim,
              date: dateHoliday
            }).subscribe()
            setModalHolidays(false)
          }}
        >Confirmar</button>
      </div>
    </div>
  )
}

export default ModalHoliday
