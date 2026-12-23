import { ChevronDown, Moon, Plus, Sun } from 'lucide-react'
import { CATEGORIES, NEIGHBORHOODS } from '../../data/accra'
import type { Category, Coords, OutniteEvent, RsvpStatus, Theme } from '../../types'
import { EventCard } from '../EventCard'

type Props = {
  events: OutniteEvent[]
  origin: Coords
  neighborhood: string
  category: Category | 'All'
  theme: Theme
  rsvps: Record<string, RsvpStatus>
  onNeighborhood: (value: string) => void
  onCategory: (value: Category | 'All') => void
  onTheme: () => void
  onProfile: () => void
  onCreate: () => void
  onOpen: (event: OutniteEvent) => void
  profileInitials: string
}

export function ExploreScreen({
  events,
  origin,
  neighborhood,
  category,
  theme,
  rsvps,
  onNeighborhood,
  onCategory,
  onTheme,
  onProfile,
  onCreate,
  onOpen,
  profileInitials,
}: Props) {
  const filtered = events.filter((event) => {
    const hoodOk = neighborhood === 'All Accra' || event.neighborhood === neighborhood
    const categoryOk = category === 'All' || event.category === category
    return hoodOk && categoryOk
  })

  const popular = [...filtered]
    .filter((event) => (event.friends?.length ?? event.friendIds.length) > 0)
    .sort(
      (a, b) =>
        (b.friends?.length ?? b.friendIds.length) - (a.friends?.length ?? a.friendIds.length),
    )

  return (
    <div className="flex h-full flex-col">
      <header className="px-4 pb-3 pt-5">
        <div className="flex items-center justify-between gap-3">
          <label className="relative min-w-0">
            <span className="sr-only">Neighborhood</span>
            <select
              value={neighborhood}
              onChange={(event) => onNeighborhood(event.target.value)}
              className="appearance-none bg-transparent pr-6 text-[15px] font-semibold outline-none"
            >
              {NEIGHBORHOODS.map((item) => (
                <option key={item.name} value={item.name}>
                  Nearby · {item.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCreate}
              className="grid h-10 w-10 place-items-center rounded-full bg-[var(--chip)]"
              aria-label="Post a plot"
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              onClick={onTheme}
              className="grid h-10 w-10 place-items-center rounded-full bg-[var(--chip)]"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              type="button"
              onClick={onProfile}
              className="grid h-10 w-10 place-items-center rounded-full bg-[var(--ink)] text-[12px] font-bold text-[var(--canvas)]"
              aria-label="Open profile"
            >
              {profileInitials}
            </button>
          </div>
        </div>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          <FilterChip active={category === 'All'} onClick={() => onCategory('All')} label="All" />
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item}
              active={category === item}
              onClick={() => onCategory(item)}
              label={item}
            />
          ))}
        </div>
      </header>

      <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-4 pb-28">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[18px] font-semibold tracking-[-0.03em]">Recommended for you</h2>
            <span className="font-mono text-[12px] text-[var(--muted)]">{filtered.length}</span>
          </div>
          <div className="space-y-3">
            {filtered.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                origin={origin}
                rsvp={rsvps[event.id]}
                onOpen={onOpen}
              />
            ))}
            {filtered.length === 0 ? (
              <p className="rounded-[24px] bg-[var(--card)] p-5 text-[14px] text-[var(--muted)]">
                No plans in this pocket of Accra yet. Try another neighborhood or post a plot.
              </p>
            ) : null}
          </div>
        </section>

        {popular.length > 0 ? (
          <section>
            <h2 className="mb-3 text-[18px] font-semibold tracking-[-0.03em]">Popular with your friends</h2>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
              {popular.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onOpen(event)}
                  className="w-[220px] shrink-0 overflow-hidden rounded-[24px] bg-[var(--card)] text-left shadow-[var(--shadow)]"
                >
                  <img src={event.cover} alt="" className="h-28 w-full object-cover" />
                  <div className="p-3">
                    <p className="truncate text-[14px] font-semibold">{event.title}</p>
                    <p className="mt-1 text-[12px] text-[var(--muted)]">{event.neighborhood}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold ${
        active ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'bg-[var(--chip)] text-[var(--ink)]'
      }`}
    >
      {label}
    </button>
  )
}
