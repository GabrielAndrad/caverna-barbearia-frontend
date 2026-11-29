import React, { useEffect, useState } from 'react'
import adminAvatar from '../../../assets/visual/admin-avatar.png'

const RELEASE_AT = new Date('2026-11-29T12:00:00-03:00').getTime()

const getRemaining = () => {
  const total = Math.max(0, RELEASE_AT - Date.now())
  const seconds = Math.floor(total / 1000)
  return {
    total,
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60
  }
}

const pad = (value: number) => String(value).padStart(2, '0')

export const SiteReleaseGate: React.FunctionComponent<{ children: React.ReactNode }> = ({ children }) => {
  const [released, setReleased] = useState(() => getRemaining().total === 0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setReleased(getRemaining().total === 0)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!released) {
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = previousOverflow
      }
    }
    return undefined
  }, [released])

  if (released) return <>{children}</>

  return (
    <main className="site-release-gate">
      <div className="site-release-gate__content">
        <SurpriseCountdown />
        <div className="site-release-socials" aria-label="Redes sociais">
          <a href="https://www.instagram.com/cavernabarbearia__/" target="_blank" rel="noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
          </a>
          <a href="https://api.whatsapp.com/send?phone=5515997406083" target="_blank" rel="noreferrer" aria-label="WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" /><path d="M9 8.5c.3-.4.7-.4.9 0l.7 1.4c.2.3.1.6-.1.8l-.6.5c.6 1.2 1.5 2.1 2.7 2.7l.5-.6c.2-.2.5-.3.8-.1l1.4.7c.4.2.4.6 0 .9-.5.6-1.3.9-2.1.7-2.6-.7-5-3.1-5.7-5.7-.2-.8.1-1.6.7-2.1Z" /></svg>
          </a>
          <a href="https://www.facebook.com/gabriel.ibanhes.3" target="_blank" rel="noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h2V4.5c-.4-.1-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3V11H7v3.5h2.3V21H13v-6.5h2.8l.5-3.5H13V9c0-.7.2-1 1-1Z" /></svg>
          </a>
        </div>
      </div>
    </main>
  )
}

const SurpriseCountdown: React.FunctionComponent = () => {
  const [remaining, setRemaining] = useState(getRemaining)

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemaining()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const released = remaining.total === 0

  return (
    <section className={`surprise-countdown ${released ? 'is-released' : ''}`} aria-live="polite">
      <img className="surprise-countdown__logo" src={adminAvatar} alt="Caverna Barbearia" />
      <span className="surprise-countdown__eyebrow">
        {released ? 'NOVIDADE LIBERADA' : 'EM BREVE'}
      </span>
      <strong>Uma nova fase começa em breve...</strong>
      {released ? (
        <p>Confira a nova Caverna Barbearia.</p>
      ) : (
        <div className="surprise-countdown__timer">
          <span><b>{pad(remaining.days)}</b><small>dias</small></span>
          <span><b>{pad(remaining.hours)}</b><small>horas</small></span>
          <span><b>{pad(remaining.minutes)}</b><small>minutos</small></span>
          <span><b>{pad(remaining.seconds)}</b><small>segundos</small></span>
        </div>
      )}
    </section>
  )
}

export default SurpriseCountdown
