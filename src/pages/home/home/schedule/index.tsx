import React, { useEffect, useRef, useState } from 'react'
import './index.scss'
import img from '../../../../assets/logo.png'
import degradeIcon from '../../../../assets/visual/service-icons/degrade.png'
import degradeBrowIcon from '../../../../assets/visual/service-icons/degrade-sobrancelha.png'
import barbaIcon from '../../../../assets/visual/service-icons/barba.png'
import barbaOzonioIcon from '../../../../assets/visual/service-icons/barba-ozonio.png'
import cabeloBarbaIcon from '../../../../assets/visual/service-icons/cabelo-barba.png'
import comboOzonioIcon from '../../../../assets/visual/service-icons/combo-ozonio.png'
import pezinhoIcon from '../../../../assets/visual/service-icons/pezinho.png'
import storeSchedule from '../../../../store/schedule-store'
import moment from 'moment'
import LoadingSpinner from '../../../../components/Spinner'
import storeHome from '../../../../store/home-store'
import { getHoursByDate, saveScheduleApi } from '../../../../services/schedule-service'
import { isClosedBookingDate, listBookingDates } from './booking-dates'
import '../../../../../node_modules/react-toastify/dist/ReactToastify.css';
import { ToastContainer, toast } from 'react-toastify';
import InputMask from 'react-input-mask';
import ModalScheduleEnd from '../schedule-end'
import CalendarDate from './calendar/indext'
import { post } from '../../../../services/api'

moment.locale('pt-br');

interface IProps {
  changeMenu:(menu) => void
}

const splitServiceLabel = (title: string) => {
  const match = String(title).match(/^(.*?)\s*\(([^)]+)\)\s*$/)
  if (!match) return { name: title, duration: '' }
  return { name: match[1], duration: match[2] }
}

const timeToMinutes = (value: string) => {
  const [hour = 0, minute = 0] = String(value).split(':').map(Number)
  return hour * 60 + minute
}

const nextSlotBlocksDouble = (hours, index) => {
  const current = hours[index]
  const next = hours[index + 1]
  if (!current || !next) return true
  if (timeToMinutes(next.value) - timeToMinutes(current.value) !== 40) return true
  return Boolean(next.disabled || next.isPast)
}

const isPastBookingSlot = (dateValue, hourValue) => {
  if (!dateValue || !hourValue) return true
  const [h, m = 0, s = 0] = String(hourValue).split(':').map(Number)
  const slot = new Date(dateValue)
  if (Number.isNaN(slot.getTime())) return true
  slot.setHours(h || 0, m || 0, s || 0, 0)
  return slot.getTime() <= Date.now()
}

const isSlotAvailable = (hours, el, index, serviceTime, dateValue) => {
  if (!el || el.disabled || el.isPast) return false
  if (dateValue && isPastBookingSlot(dateValue, el.value)) return false
  if (serviceTime === 2) return !nextSlotBlocksDouble(hours, index)
  return true
}


const Schedule:React.FunctionComponent<IProps> = ({
  changeMenu
}) => {
  const {setShowSchedule} = storeHome()
  const {setLoading,isLoading,hoursSelected,getHours} = storeSchedule()
  const [typeSelected,setTypeSelected] = useState({
    title: '',
    value:'',
    time:1,
    id:0
  })
  const [selectDate,onChangeSelectDate] = useState<any>()
  const [scheduleSelected,setScheduleSelected] = useState<any>({user:{name:'',phone:''}})
  const [steps,setStep] = useState<any>('infos') 
  const [modalEnd,openModalEnd]= useState('')
  const [quickLoading, setQuickLoading] = useState(false)
  const bookingDates = listBookingDates()
  const timesSectionRef = useRef<HTMLDivElement>(null)
  const shouldScrollTimes = useRef(false)

  const scheduleTypes = [{
    id: 1,
    title: 'Cabelo (degradê ou tradicional) (40 minutos)',
    value: 'R$ 40,00',
    time: 1
  }, {
    id: 2,
    title: 'Cabelo e sobrancelha (40 minutos)',
    value: 'R$ 45,00',
    time: 1
  }, {
    id: 3,
    title: 'Barba (40 minutos)',
    value: 'R$ 40,00',
    time: 1
  }, {
    id: 4,
    title: 'Barba (com vapor de ozônio) (40 minutos)',
    value: 'R$ 50,00',
    time: 1
  }, {
    id: 5,
    title: 'Cabelo e barba (1 hora e 20 minutos)',
    value: 'R$ 80,00',
    time: 2
  }, {
    id: 6,
    title: 'Cabelo e barba (com vapor de ozônio) (1 hora e 20 minutos)',
    value: 'R$ 90,00',
    time: 2
  }, {
    id: 7,
    title: 'Pezinho (40 minutos)',
    value: 'R$ 25,00',
    time: 1
  }]

  const serviceIcons = {
    1: degradeIcon,
    2: degradeBrowIcon,
    3: barbaIcon,
    4: barbaOzonioIcon,
    5: cabeloBarbaIcon,
    6: comboOzonioIcon,
    7: pezinhoIcon
  }

  const handleTypes = (item) => {
    const Data = new Date()
    Data.setDate(Data.getDate() + (new Date().getDay()+1))
    getHours((new Date().getDay() === 0 || new Date().getDay() === 1)? Data:new Date())
    setTypeSelected(item)
  }

  const handleSelectHours = (item) => {
    if(!!typeSelected && selectDate){
      setScheduleSelected({
        typeCut: {
          title:typeSelected.title,
          price:typeSelected.value,
          time:typeSelected.time,
          id: typeSelected.id
        },
        dateRegister:moment(new Date()).format('DD/MM/YYYY'),
        hour: item.value,
        time:typeSelected.time,
        date: selectDate,
        user: {
          name:'',
          phone:''
        }
      })
    }
  
  }

  const returnStep = () => {
    if(steps === 'review'){
      setStep('user')
    } else {
      if(steps === 'user'){
        setStep('infos')
      } else {
          if(typeSelected){
            setTypeSelected({title:'',value:'',time:0,id:0})
            onChangeSelectDate(undefined)
        }
      }
    }
  }

  const findQuickSlot = () => {
    const dates = bookingDates.filter((date) => !isClosedBookingDate(date)).slice(0, 15)
    setQuickLoading(true)

    const search = (index) => {
      if (index >= dates.length) {
        setQuickLoading(false)
        toast.error('Nenhum horário disponível no momento!', {
          position: "bottom-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        })
        return
      }

      getHoursByDate(dates[index]).subscribe((response) => {
        const hours = response || []
        const found = hours.find((el, hourIndex) =>
          isSlotAvailable(hours, el, hourIndex, typeSelected.time, dates[index])
        )

        if (!found) {
          search(index + 1)
          return
        }

        shouldScrollTimes.current = true
        onChangeSelectDate(dates[index])
        getHours(dates[index])
        setScheduleSelected({
          typeCut: {
            title: typeSelected.title,
            price: typeSelected.value,
            time: typeSelected.time,
            id: typeSelected.id
          },
          dateRegister: moment(new Date()).format('DD/MM/YYYY'),
          hour: found.value,
          time: found.time,
          date: dates[index],
          user: { name: '', phone: '' }
        })
        setQuickLoading(false)
      }, () => search(index + 1))
    }

    search(0)
  }

  useEffect(() => {
    if (!shouldScrollTimes.current || isLoading || !selectDate) return
    shouldScrollTimes.current = false
    const node = timesSectionRef.current
    if (!node) return
    requestAnimationFrame(() => {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [isLoading, hoursSelected, selectDate])

  const handleBack = () => {
    if (steps === 'infos' && !typeSelected.title) {
      setShowSchedule(false)
      return
    }
    returnStep()
  }

  const nextStep = (step) => {
    setStep(step)
  }
  const saveSchedule = () => {
    setLoading(true)
    getHoursByDate(scheduleSelected.date).subscribe((latestHours) => {
      const selectedIndex = (latestHours || []).findIndex((hour) => hour.value === scheduleSelected.hour)
      const selectedHour = selectedIndex >= 0 ? latestHours[selectedIndex] : null
      const stillAvailable = selectedHour && isSlotAvailable(
        latestHours,
        selectedHour,
        selectedIndex,
        typeSelected.time,
        scheduleSelected.date
      )

      if (!stillAvailable) {
        setLoading(false)
        getHours(scheduleSelected.date)
        setStep('infos')
        toast.error('Este horário acabou de ser reservado. Escolha outro horário.', {
          position: "top-right",
          autoClose: 8000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        })
        return
      }

      saveScheduleApi(scheduleSelected)
        .subscribe(response => {
          setLoading(false)
          openModalEnd(response.scheduleModel._id)
          toast.success('Agendamento cadastrado com sucesso!', {
            position: "bottom-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          })
        }, err => {
          setLoading(false)
          console.log(err)
          toast.error('Falha ao salvar agendamento, ' + err.data, {
            position: "top-right",
            autoClose: 8000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          })
        })
    }, () => {
      setLoading(false)
      toast.error('Não foi possível confirmar a disponibilidade. Tente novamente.', {
        position: "top-right",
        autoClose: 8000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      })
    })
  }

  const handleUser = (type,value) => {
    const selected = scheduleSelected

    selected.user[type] = value
    setScheduleSelected({...selected})

  }

  const handleDisabled = (step) => {

    if(step === 'user'){
      if(scheduleSelected){
        return !scheduleSelected.user || (!scheduleSelected.user.phone || scheduleSelected.user.phone.length !== 14) || !scheduleSelected.user.name
      } else {
        return false
      }
    } else {
      if(step === 'date'){
        if(scheduleSelected){
          return !scheduleSelected.date || !scheduleSelected.hour
        } else {
          return false
        }
      }
    }
   
  }

  const onChange = (event) => {
      handleUser('phone',event.target.value)
  }
 
  const beforeMaskedValueChange = (newState, oldState, userInput) => {
    var { value } = newState;
    var selection = newState.selection;
    var cursorPosition = selection ? selection.start : null;
 
    // keep minus if entered by user
    if (value.endsWith('-') && userInput !== '-') {
      if (cursorPosition === value.length) {
        cursorPosition--;
        selection = { start: cursorPosition, end: cursorPosition };
      }
      value = value.slice(0, -1);
    }
 
    return {
      value,
      selection
    };
  }

  const backIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )

  const topbar = (title, onBack) => (
    <header className="topbar">
      <button type="button" className="icon-btn" aria-label="Voltar" onClick={onBack}>{backIcon}</button>
      <h2 className="page-title">{title}</h2>
      <span className="icon-btn" aria-hidden="true" />
    </header>
  )

  const scheduleView = modalEnd
    ? 'end'
    : steps === 'review'
      ? 'review'
      : steps === 'user'
        ? 'user'
        : typeSelected.title
          ? 'calendar'
          : 'services'

  if (modalEnd) {
    return (
      <div key="end" className="page-transition">
        <ModalScheduleEnd
          openModalConfirm={openModalEnd}
          scheduleId={modalEnd}
          setShowSchedule={() => setShowSchedule(false)}
          scheduleSelected={scheduleSelected}
        />
      </div>
    )
  }

  return(
    <div key={scheduleView} className="page-transition">
      <ToastContainer/>
      {steps === 'infos' && !typeSelected.title && (
        <section className="screen services-screen">
          {topbar('Serviços', handleBack)}
          <p className="services-intro">Escolha o serviço desejado</p>
          <ul className="schedule-list">
            {scheduleTypes.map((item) => {
              const { name, duration } = splitServiceLabel(item.title)
              return (
                <li key={item.id} onClick={() => handleTypes(item)} className="schedule-list-item" style={{ animationDelay: `${item.id * 35}ms` }}>
                  <div className="schedule-list-item__main">
                    <span className="schedule-list-item__icon">
                      <img src={serviceIcons[item.id] || img} alt="" />
                    </span>
                    <span className="schedule-list-item__copy">
                      <span className="schedule-list-item__name">{name}</span>
                      {duration && (
                        <small className="schedule-list-item__duration">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="8.5" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                          {duration}
                        </small>
                      )}
                    </span>
                  </div>
                  <strong>{item.value}</strong>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {steps === 'infos' && !!typeSelected.title && (
        <section className="screen calendar-screen">
          {topbar('Escolha o horário', handleBack)}
          <div className="calendar-service">
            <strong>{typeSelected.title}</strong>
            <small>{typeSelected.value}</small>
          </div>
          <p className="services-intro">Selecione o dia e o horário disponíveis</p>
          <button type="button" className="quick-booking" onClick={findQuickSlot} disabled={quickLoading}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 8v4l2.5 2.5" />
            </svg>
            <span>
              <strong>Agendamento rápido</strong>
              <small>clique para Encontrar o horário mais próximo</small>
            </span>
          </button>
          <div className="quick-booking-loading" hidden={!quickLoading}>
            <div className="quick-booking-loading__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="6" cy="6" r="2.5" />
                <circle cx="6" cy="18" r="2.5" />
                <path d="M8.2 7.8L20 18M8.2 16.2L20 6" />
              </svg>
            </div>
            <strong>Aguarde</strong>
            <p>Procurando o horário disponível mais próximo...</p>
          </div>
          <CalendarDate
            value={selectDate}
            selectDate={(date) => {
              shouldScrollTimes.current = true
              onChangeSelectDate(date)
              getHours(date)
            }}
          />
          <div ref={timesSectionRef}>
          <h3 className="section-title section-title--spaced">Horários disponíveis</h3>
          <div className="time-legend">
            <span><i className="time-legend__swatch time-legend__swatch--free" /> Livre</span>
            <span><i className="time-legend__swatch time-legend__swatch--taken" /> Agendado</span>
            <span><i className="time-legend__swatch time-legend__swatch--selected" /> Selecionado</span>
          </div>
          <div className="time-slots calendar-times">
            {selectDate && hoursSelected.map((el) => {
              const index = hoursSelected.map(hour => hour.value).indexOf(el.value)
              const selected = el.value === scheduleSelected?.hour
              const available = isSlotAvailable(hoursSelected, el, index, typeSelected.time, selectDate)
              const blocked = !available && !selected
              return (
                <button
                  type="button"
                  key={`${selectDate}-${el.value}`}
                  className={`time-chip ${selected && available ? 'is-active' : ''} ${!available ? 'is-disabled' : ''}`}
                  onClick={() => {
                    available
                      ? handleSelectHours(el)
                      : toast.error('Este horário não está disponivel no momento!', {
                        position: "bottom-right",
                        autoClose: 5000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: "light",
                      })
                  }}
                >
                  {!isLoading && <span>{el.value.slice(0, 5)}</span>}
                </button>
              )
            })}
          </div>
          </div>
          <footer className="calendar-footer">
            <button
              type="button"
              disabled={handleDisabled('date')}
              className="btn btn--primary calendar-confirm"
              onClick={() => {
                nextStep('user')
                setScheduleSelected(scheduleSelected)
              }}
            >Continuar</button>
          </footer>
        </section>
      )}

      {steps === 'user' && (
        <section className="screen auth-screen">
          {topbar('Seus dados', handleBack)}
          <div className="auth-heading">
            <h3>Preencha seus dados</h3>
            <p>Usaremos o nome e o WhatsApp para identificar o agendamento.</p>
          </div>
          <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
            <label>
              Nome completo
              <input
                maxLength={50}
                onChange={(event: any) => handleUser('name', event.target.value)}
                type="text"
                placeholder="Digite seu nome"
              />
            </label>
            <label>
              Telefone
              <InputMask
                mask="(99)99999-9999"
                maskChar={null}
                placeholder="Digite seu whatsapp"
                onChange={onChange}
                beforeMaskedValueChange={beforeMaskedValueChange}
              />
            </label>
            <button
              type="button"
              disabled={handleDisabled('user')}
              className="btn btn--primary btn--block"
              onClick={() => {
                if (steps === 'user')
                  post(`https://hook.us1.make.com/wkwqejgw51h3j4u3d3ec8cm7yrybbacs`, {
                    phone: scheduleSelected.user.phone
                  }).subscribe((response) => {
                    if (response) {
                      nextStep('review')
                    } else {
                      toast.error('Digite um telefone válido', {
                        position: "bottom-right",
                        autoClose: 5000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: "light",
                      })
                    }
                  }, () => {
                    nextStep('review')
                  })
              }}
            >Continuar</button>
          </form>
        </section>
      )}

      {steps === 'review' && (
        <section className="screen summary-screen">
          {topbar('Resumo', handleBack)}
          <div className="summary-heading">
            <span>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1.2 14.2l-3.5-3.5 1.4-1.4 2.1 2.1 4.5-4.5 1.4 1.4-5.9 5.9z" /></svg>
            </span>
            <h3>Confira seu agendamento</h3>
            <p>Verifique com atenção. Se houver algum erro, volte e altere os dados.</p>
          </div>
          <div className="summary-card">
            <div><small>Serviço</small><strong>{scheduleSelected.typeCut?.title}</strong></div>
            <div><small>Preço</small><strong>{scheduleSelected.typeCut?.price}</strong></div>
            <div><small>Data</small><strong>{scheduleSelected.date ? moment(scheduleSelected.date).format('DD/MM/YYYY') : ''}</strong></div>
            <div><small>Horário</small><strong>{scheduleSelected.hour}</strong></div>
            <div><small>Nome</small><strong>{scheduleSelected.user?.name}</strong></div>
            <div><small>Telefone</small><strong>{scheduleSelected.user?.phone}</strong></div>
          </div>
          <footer className="summary-footer">
            <button type="button" disabled={isLoading} className="btn btn--primary btn--block" onClick={() => saveSchedule()}>
              {isLoading && <LoadingSpinner />} Salvar agendamento
            </button>
            <button type="button" className="btn btn--ghost btn--block" onClick={() => setStep('infos')}>Alterar data ou horário</button>
          </footer>
        </section>
      )}
    </div>
  )
}

export default Schedule
