import { CalendarDays, Compass, Map, Search } from 'lucide-react'
import type { Tab } from '../types'

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'map', label: 'Map', icon: Map },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'search', label: 'Search', icon: Search },
]

type Props = {
  tab: Tab
  onChange: (tab: Tab) => void
}

export function BottomNav({ tab, onChange }: Props) {
  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-0 z-[1100] px-4 pb-4">
      <div className="glass pointer-events-auto mx-auto flex items-center justify-between rounded-full px-2 py-2">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex min-w-[72px] flex-col items-center gap-1 rounded-full px-3 py-2 text-[11px] font-semibold ${
                active ? 'bg-[var(--ink)] text-[var(--canvas)]' : 'text-[var(--muted)]'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
