import { Flame, MapPin } from 'lucide-react'
import type { Coords, OutniteEvent, RsvpStatus } from '../types'
import { formatDistance, formatWhen, friendsFor, haversineKm } from '../lib/format'
import { AvatarStack } from './AvatarStack'

type Props = {
  event: OutniteEvent
  origin: Coords
  rsvp?: RsvpStatus
  onOpen: (event: OutniteEvent) => void
}

export function EventCard({ event, origin, rsvp, onOpen }: Props) {
  const friends = friendsFor(event)
  const distance = formatDistance(haversineKm(origin, event))
  const flames = event.interestCount

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className="flex w-full items-center gap-3 rounded-[24px] bg-[var(--card)] p-3 text-left shadow-[var(--shadow)]"
    >
      <img
        src={event.cover}
        alt=""
        className="h-[74px] w-[74px] shrink-0 rounded-[18px] object-cover bg-[var(--chip)]"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold tracking-[-0.02em]">{event.title}</h3>
        <p className="mt-1 flex items-center gap-2 text-[12px] text-[var(--muted)]">
          <span>{formatWhen(event.startsAt)}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[var(--flame)]">
            <Flame size={12} />
            {flames}
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <MapPin size={12} />
            {distance}
          </span>
        </p>
        <div className="mt-2">
          {friends.length > 0 ? (
            <AvatarStack friends={friends} />
          ) : (
            <p className="text-[12px] text-[var(--muted)]">
              {rsvp ? `${rsvp === 'going' ? 'Going' : 'Interested'} · ` : ''}
              {event.neighborhood}
            </p>
          )}
        </div>
      </div>
    </button>
  )
}
