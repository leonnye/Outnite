import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES, NEIGHBORHOODS } from '../data/accra'
import type { Category, OutniteEvent } from '../types'

type Props = {
  onClose: () => void
  onCreate: (event: OutniteEvent) => void
}

export function NewEventSheet({ onClose, onCreate }: Props) {
  const [title, setTitle] = useState('')
  const [venue, setVenue] = useState('')
  const [neighborhood, setNeighborhood] = useState('Osu')
  const [category, setCategory] = useState<Category>('Music')
  const [priceLabel, setPriceLabel] = useState('Free entry')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const hood = NEIGHBORHOODS.find((item) => item.name === neighborhood) ?? NEIGHBORHOODS[1]
    const starts = new Date()
    starts.setHours(starts.getHours() + 4, 0, 0, 0)

    onCreate({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      description: 'A new plot posted from outnite.',
      category,
      cover:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70',
      hostName: 'You',
      hostHandle: '@you',
      venue: venue.trim(),
      neighborhood: hood.name === 'All Accra' ? 'Osu' : hood.name,
      lat: hood.lat,
      lng: hood.lng,
      startsAt: starts.toISOString(),
      priceLabel: priceLabel.trim() || 'Free entry',
      isFree: /free/i.test(priceLabel),
      interestCount: 1,
      friendIds: [],
    })
  }

  return (
    <div className="absolute inset-0 z-[1300] bg-black/30" onClick={onClose}>
      <form
        onSubmit={submit}
        className="absolute inset-x-0 bottom-0 rounded-t-[32px] bg-[var(--canvas)] px-5 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--line)]" />
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl tracking-[-0.04em]">Post a plot</p>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-[var(--chip)]"
            aria-label="Close new event"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-4 space-y-3">
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Event title"
            className="w-full rounded-[18px] bg-[var(--card)] px-4 py-3 outline-none"
          />
          <input
            required
            value={venue}
            onChange={(event) => setVenue(event.target.value)}
            placeholder="Venue"
            className="w-full rounded-[18px] bg-[var(--card)] px-4 py-3 outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
              className="rounded-[18px] bg-[var(--card)] px-4 py-3 outline-none"
            >
              {NEIGHBORHOODS.filter((item) => item.name !== 'All Accra').map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className="rounded-[18px] bg-[var(--card)] px-4 py-3 outline-none"
            >
              {CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <input
            value={priceLabel}
            onChange={(event) => setPriceLabel(event.target.value)}
            placeholder="Free entry or GHS 40"
            className="w-full rounded-[18px] bg-[var(--card)] px-4 py-3 outline-none"
          />
        </div>
        <button
          type="submit"
          className="mt-5 w-full rounded-full bg-[var(--ink)] py-4 text-[15px] font-semibold text-[var(--canvas)]"
        >
          Publish to Accra
        </button>
      </form>
    </div>
  )
}
