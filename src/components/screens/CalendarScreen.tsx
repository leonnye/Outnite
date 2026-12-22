import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Coords, OutniteEvent, RsvpStatus } from '../../types'
import { formatDayLabel, sameDay } from '../../lib/format'
import { EventCard } from '../EventCard'

type Props = {
  events: OutniteEvent[]
  origin: Coords
  selectedDate: Date
  mineOnly: boolean
  rsvps: Record<string, RsvpStatus>
  onSelectDate: (date: Date) => void
  onMineOnly: (value: boolean) => void
  onOpen: (event: OutniteEvent) => void
}

export function CalendarScreen({
  events,
  origin,
  selectedDate,
  mineOnly,
  rsvps,
  onSelectDate,
  onMineOnly,
  onOpen,
}: Props) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() + index)
    return date
  })

  const dayEvents = events.filter((event) => {
    const onDay = sameDay(event.startsAt, selectedDate)
    const mine = !mineOnly || Boolean(rsvps[event.id])
    return onDay && mine
  })

  const shiftDay = (delta: number) => {
    const next = new Date(selectedDate)
    next.setDate(next.getDate() + delta)
    onSelectDate(next)
  }

  return (
    <div className="flex h-full flex-col px-4 pb-28 pt-5">
      <h1 className="font-display text-3xl tracking-[-0.05em]">Calendar</h1>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
        {days.map((day) => {
          const active =
            day.getFullYear() === selectedDate.getFullYear() &&
            day.getMonth() === selectedDate.getMonth() &&
            day.getDate() === selectedDate.getDate()
          const hasPlan = events.some(
            (event) => sameDay(event.startsAt, day) && (!mineOnly || Boolean(rsvps[event.id])),
          )
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`flex h-[72px] w-[52px] shrink-0 flex-col items-center justify-center rounded-[20px] ${
                active ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--card)]'
              }`}
            >
              <span className="text-[11px] font-semibold">
                {day.toLocaleDateString('en-GH', { weekday: 'short' })}
              </span>
              <span className="font-mono mt-1 text-[16px]">{day.getDate()}</span>
              <span
                className={`mt-1 h-1.5 w-1.5 rounded-full ${
                  hasPlan ? (active ? 'bg-[var(--canvas)]' : 'bg-[var(--flame)]') : 'bg-transparent'
                }`}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={() => shiftDay(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-[var(--chip)]">
          <ChevronLeft size={16} />
        </button>
        <p className="text-[14px] font-semibold">{formatDayLabel(selectedDate)}</p>
        <button type="button" onClick={() => shiftDay(1)} className="grid h-9 w-9 place-items-center rounded-full bg-[var(--chip)]">
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onMineOnly(false)}
          className={`rounded-full px-3 py-2 text-[12px] font-semibold ${
            !mineOnly ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)]'
          }`}
        >
          All day
        </button>
        <button
          type="button"
          onClick={() => onMineOnly(true)}
          className={`rounded-full px-3 py-2 text-[12px] font-semibold ${
            mineOnly ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)]'
          }`}
        >
          My plans
        </button>
      </div>

      <div className="no-scrollbar mt-4 flex-1 space-y-3 overflow-y-auto">
        {dayEvents.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            origin={origin}
            rsvp={rsvps[event.id]}
            onOpen={onOpen}
          />
        ))}
        {dayEvents.length === 0 ? (
          <p className="rounded-[24px] bg-[var(--card)] p-5 text-[14px] text-[var(--muted)]">
            Nothing on this day yet. Mark a plan Interested and it will land in My plans.
          </p>
        ) : null}
      </div>
    </div>
  )
}
