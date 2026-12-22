import { BadgeCheck, Flame, MapPin, Navigation, Share2, X } from 'lucide-react'
import type { Coords, OutniteEvent, RsvpStatus } from '../types'
import {
  formatDistance,
  formatWhen,
  friendsFor,
  haversineKm,
  mapsUrl,
  whatsappUrl,
} from '../lib/format'
import { AvatarStack } from './AvatarStack'

type Props = {
  event: OutniteEvent
  origin: Coords
  rsvp?: RsvpStatus
  onClose: () => void
  onRsvp: (status: RsvpStatus | null) => void
}

export function EventDetail({ event, origin, rsvp, onClose, onRsvp }: Props) {
  const friends = friendsFor(event)
  const flames = event.interestCount + (rsvp ? 1 : 0)

  const nextStatus = (): RsvpStatus | null => {
    if (!rsvp) return 'interested'
    if (rsvp === 'interested') return 'going'
    return null
  }

  const label = !rsvp ? 'Interested' : rsvp === 'interested' ? 'Going' : 'Going · Pulling up'

  return (
    <div className="absolute inset-0 z-[1300] flex flex-col bg-[var(--canvas)]">
      <div className="relative h-56 shrink-0">
        <img src={event.cover} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas)] to-transparent" />
        <button
          type="button"
          onClick={onClose}
          className="glass absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full"
          aria-label="Close event"
        >
          <X size={18} />
        </button>
      </div>

      <div className="no-scrollbar -mt-10 flex-1 overflow-y-auto px-4 pb-28">
        <img
          src={event.cover}
          alt=""
          className="h-[168px] w-[168px] rounded-[28px] object-cover shadow-[var(--shadow)]"
        />
        <h1 className="font-display mt-4 text-[32px] leading-none tracking-[-0.05em]">{event.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-[var(--muted)]">
          <span>{formatWhen(event.startsAt)}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[var(--flame)]">
            <Flame size={13} />
            {flames}
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <MapPin size={13} />
            {formatDistance(haversineKm(origin, event))}
          </span>
        </p>

        <div className="mt-5 rounded-[24px] bg-[var(--card)] p-4">
          <p className="text-[12px] text-[var(--muted)]">Hosted by</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="font-semibold">{event.hostName}</p>
            <BadgeCheck size={16} className="text-[var(--flame)]" />
          </div>
          <p className="text-[13px] text-[var(--muted)]">{event.hostHandle}</p>
        </div>

        <a
          href={mapsUrl(event)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center justify-between rounded-[24px] bg-[var(--card)] p-4"
        >
          <div>
            <p className="font-semibold">{event.venue}</p>
            <p className="text-[13px] text-[var(--muted)]">
              {event.neighborhood}, Accra · {event.priceLabel}
            </p>
          </div>
          <Navigation size={18} />
        </a>

        <div className="mt-3 rounded-[24px] bg-[var(--card)] p-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Details</p>
          <p className="mt-2 text-[14px] leading-6">{event.description}</p>
          {event.doorNote ? <p className="mt-2 text-[13px] text-[var(--muted)]">{event.doorNote}</p> : null}
          {event.dressCode ? <p className="mt-1 text-[13px] text-[var(--muted)]">Dress: {event.dressCode}</p> : null}
        </div>

        <div className="mt-3 rounded-[24px] bg-[var(--card)] p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Circle pulling up</p>
            <a
              href={whatsappUrl(event)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[var(--chip)] px-3 py-2 text-[12px] font-semibold"
            >
              Ask on WhatsApp
            </a>
          </div>
          <div className="mt-3">
            {friends.length > 0 ? (
              <AvatarStack friends={friends} size={28} />
            ) : (
              <p className="text-[13px] text-[var(--muted)]">No friends marked yet. Be the first from your circle.</p>
            )}
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex gap-3 bg-[var(--canvas)] px-4 pb-5 pt-3">
        <button
          type="button"
          onClick={() => onRsvp(nextStatus())}
          className="flex-1 rounded-full bg-[var(--ink)] py-4 text-[15px] font-semibold text-[var(--canvas)]"
        >
          {label}
        </button>
        <a
          href={whatsappUrl(event)}
          target="_blank"
          rel="noreferrer"
          className="grid h-14 w-14 place-items-center rounded-full bg-[var(--chip)]"
          aria-label="Share on WhatsApp"
        >
          <Share2 size={18} />
        </a>
      </div>
    </div>
  )
}
