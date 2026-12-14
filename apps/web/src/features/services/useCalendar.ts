import { useLayoutEffect, useRef, useState } from 'react'
import { todayInMexico } from './model'

export function shift(month: string, amount: number) {
  const date = new Date(month + '-01T00:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + amount)
  return date.toISOString().slice(0, 7)
}

function bounds(box: HTMLDivElement) {
  const left = box.querySelector('th')!.getBoundingClientRect().right
  const right = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth
  return { left, right }
}

function scroll(box: HTMLDivElement, delta: number) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  box.scrollTo({ left: box.scrollLeft + delta, behavior: reduced ? 'instant' : 'smooth' })
}

function center(box: HTMLDivElement, date: string) {
  const day = box.querySelector<HTMLElement>('[data-date="' + date + '"]')
  if (!day) return false
  const { left, right } = bounds(box)
  const rect = day.getBoundingClientRect()
  day.focus({ preventScroll: true })
  scroll(box, (rect.left + rect.right - left - right) / 2)
  return true
}

export function useCalendar(month: string, onMonth: (key: string) => void, active: boolean) {
  const viewport = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState([month])
  const [today, setToday] = useState(todayInMexico)
  const pending = useRef<{ month: string; offset: number; date?: string } | null>(null)

  useLayoutEffect(() => {
    const box = viewport.current
    if (!box || !active) return
    const headers = Array.from(box.querySelectorAll<HTMLTableCellElement>('[data-month]'))
    const anchor = headers.find(head => head.dataset.month === month)!
    const target = pending.current?.month === month ? pending.current : null
    pending.current = null
    box.scrollLeft += anchor.getBoundingClientRect().left - bounds(box).left + (target?.offset ?? 0)
    if (target?.date) center(box, target.date)

    let timer: number
    const measure = () => {
      const { left, right } = bounds(box)
      const shown = headers.filter(head => {
        const rect = head.getBoundingClientRect()
        return rect.right > left + 0.5 && rect.left < right - 0.5
      })
      if (!shown.length) return
      const keys = shown.map(head => head.dataset.month!)
      setVisible(prev => prev.join() === keys.join() ? prev : keys)
      // Renovar el margen al terminar el movimiento conservando el mismo píxel visible.
      window.clearTimeout(timer)
      if (shown.includes(headers[0]) || shown.includes(headers.at(-1)!)) {
        timer = window.setTimeout(() => {
          const offset = left - shown[0].getBoundingClientRect().left
          pending.current = { month: keys[0], offset }
          onMonth(keys[0])
        }, 120)
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(box.querySelector('th')!)
    box.addEventListener('scroll', measure)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      box.removeEventListener('scroll', measure)
    }
  }, [active, month, onMonth])

  function step(amount: number) {
    const box = viewport.current!
    const { left } = bounds(box)
    const headers = Array.from(box.querySelectorAll<HTMLTableCellElement>('[data-month]'))
    const index = headers.findIndex(head => head.getBoundingClientRect().right > left + 0.5)
    const next = headers[index + amount]
    if (!next) return onMonth(shift(headers[index].dataset.month!, amount))
    const current = headers[index].getBoundingClientRect()
    const target = next.getBoundingClientRect()
    const dayWidth = target.width / next.colSpan
    const offset = Math.min(left - current.left, target.width - dayWidth)
    scroll(box, target.left - left + offset)
  }

  function goToday() {
    const date = todayInMexico()
    setToday(date)
    if (center(viewport.current!, date)) return
    const key = date.slice(0, 7)
    pending.current = { month: key, offset: 0, date }
    onMonth(key)
  }

  return { viewport, visible, step, today, goToday }
}
