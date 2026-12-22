import { Search } from 'lucide-react'
import { CATEGORIES } from '../../data/accra'
import type { Category, Coords, OutniteEvent, RsvpStatus } from '../../types'
import { EventCard } from '../EventCard'

type Props = {
  events: OutniteEvent[]
  origin: Coords
  query: string
  freeOnly: boolean
  category: Category | 'All'
  rsvps: Record<string, RsvpStatus>
  onQuery: (value: string) => void
  onFreeOnly: (value: boolean) => void
  onCategory: (value: Category | 'All') => void
  onOpen: (event: OutniteEvent) => void
}

export function SearchScreen({
  events,
  origin,
  query,
  freeOnly,
  category,
  rsvps,
  onQuery,
  onFreeOnly,
  onCategory,
  onOpen,
}: Props) {
  const results = events.filter((event) => {
    const haystack = `${event.title} ${event.venue} ${event.neighborhood} ${event.category}`.toLowerCase()
    const matchesQuery = haystack.includes(query.trim().toLowerCase())
    const matchesFree = !freeOnly || event.isFree
    const matchesCategory = category === 'All' || event.category === category
    return matchesQuery && matchesFree && matchesCategory
  })

  return (
    <div className="flex h-full flex-col px-4 pb-28 pt-5">
      <h1 className="font-display text-3xl tracking-[-0.05em]">Search</h1>
      <label className="mt-4 flex items-center gap-2 rounded-full bg-[var(--card)] px-4 py-3 shadow-[var(--shadow)]">
        <Search size={16} className="text-[var(--muted)]" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="free things to do this week..."
          className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--muted)]"
        />
      </label>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => onFreeOnly(!freeOnly)}
          className={`shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold ${
            freeOnly ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)]'
          }`}
        >
          Free entry
        </button>
        <button
          type="button"
          onClick={() => onCategory('All')}
          className={`shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold ${
            category === 'All' ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)]'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onCategory(item)}
            className={`shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold ${
              category === item ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="mt-4 font-mono text-[12px] text-[var(--muted)]">
        {results.length} {results.length === 1 ? 'plan' : 'plans'}
      </p>
      <div className="no-scrollbar mt-3 flex-1 space-y-3 overflow-y-auto">
        {results.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            origin={origin}
            rsvp={rsvps[event.id]}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  )
}
