import { useEffect, useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { EventDetail } from './components/EventDetail'
import { NewEventSheet } from './components/NewEventSheet'
import { ProfileSheet } from './components/ProfileSheet'
import { SplashScreen } from './components/SplashScreen'
import { TourOverlay } from './components/TourOverlay'
import { CalendarScreen } from './components/screens/CalendarScreen'
import { ExploreScreen } from './components/screens/ExploreScreen'
import { MapScreen } from './components/screens/MapScreen'
import { SearchScreen } from './components/screens/SearchScreen'
import { ACCRA_CENTER, SEED_EVENTS } from './data/accra'
import type { Category, Coords, OutniteEvent, RsvpStatus, Tab, Theme } from './types'

const THEME_KEY = 'outnite-theme'
const RSVP_KEY = 'outnite-rsvps'
const EVENTS_KEY = 'outnite-custom-events'

function readTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

function readRsvps(): Record<string, RsvpStatus> {
  try {
    return JSON.parse(localStorage.getItem(RSVP_KEY) ?? '{}') as Record<string, RsvpStatus>
  } catch {
    return {}
  }
}

function readCustomEvents(): OutniteEvent[] {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_KEY) ?? '[]') as OutniteEvent[]
  } catch {
    return []
  }
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const [tourStep, setTourStep] = useState<number | null>(null)
  const [theme, setTheme] = useState<Theme>(readTheme)
  const [tab, setTab] = useState<Tab>('explore')
  const [neighborhood, setNeighborhood] = useState('All Accra')
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [query, setQuery] = useState('')
  const [freeOnly, setFreeOnly] = useState(false)
  const [mineOnly, setMineOnly] = useState(false)
  const [selectedDate, setSelectedDate] = useState(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  })
  const [rsvps, setRsvps] = useState<Record<string, RsvpStatus>>(readRsvps)
  const [customEvents, setCustomEvents] = useState<OutniteEvent[]>(readCustomEvents)
  const [activeEvent, setActiveEvent] = useState<OutniteEvent | null>(null)
  const [mapSelection, setMapSelection] = useState<OutniteEvent | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [userLocation, setUserLocation] = useState<Coords | null>(null)

  const events = useMemo(() => [...customEvents, ...SEED_EVENTS], [customEvents])
  const origin = userLocation ?? ACCRA_CENTER

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(RSVP_KEY, JSON.stringify(rsvps))
  }, [rsvps])

  useEffect(() => {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(customEvents))
  }, [customEvents])

  const enterApp = (nextTab: Tab = 'explore') => {
    setEntered(true)
    setTourStep(null)
    setTab(nextTab)
  }

  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((position) => {
      setUserLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      })
    })
  }

  return (
    <div className="stage">
      <div className="phone">
        {!entered ? (
          <SplashScreen
            onEnter={() => enterApp('explore')}
            onTour={() => {
              setEntered(true)
              setTourStep(0)
            }}
            onMap={() => enterApp('map')}
          />
        ) : (
          <div className="relative h-full">
            {tab === 'explore' ? (
              <ExploreScreen
                events={events}
                origin={origin}
                neighborhood={neighborhood}
                category={category}
                theme={theme}
                rsvps={rsvps}
                onNeighborhood={setNeighborhood}
                onCategory={setCategory}
                onTheme={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
                onProfile={() => setProfileOpen(true)}
                onCreate={() => setCreateOpen(true)}
                onOpen={setActiveEvent}
              />
            ) : null}
            {tab === 'map' ? (
              <MapScreen
                events={events}
                origin={origin}
                neighborhood={neighborhood}
                selected={mapSelection}
                userLocation={userLocation}
                onNeighborhood={setNeighborhood}
                onSelect={setMapSelection}
                onOpen={setActiveEvent}
                onLocate={locate}
              />
            ) : null}
            {tab === 'calendar' ? (
              <CalendarScreen
                events={events}
                origin={origin}
                selectedDate={selectedDate}
                mineOnly={mineOnly}
                rsvps={rsvps}
                onSelectDate={setSelectedDate}
                onMineOnly={setMineOnly}
                onOpen={setActiveEvent}
              />
            ) : null}
            {tab === 'search' ? (
              <SearchScreen
                events={events}
                origin={origin}
                query={query}
                freeOnly={freeOnly}
                category={category}
                rsvps={rsvps}
                onQuery={setQuery}
                onFreeOnly={setFreeOnly}
                onCategory={setCategory}
                onOpen={setActiveEvent}
              />
            ) : null}

            <BottomNav tab={tab} onChange={setTab} />

            {activeEvent ? (
              <EventDetail
                event={activeEvent}
                origin={origin}
                rsvp={rsvps[activeEvent.id]}
                onClose={() => setActiveEvent(null)}
                onRsvp={(status) => {
                  setRsvps((current) => {
                    const next = { ...current }
                    if (!status) delete next[activeEvent.id]
                    else next[activeEvent.id] = status
                    return next
                  })
                }}
              />
            ) : null}

            {profileOpen ? <ProfileSheet onClose={() => setProfileOpen(false)} /> : null}
            {createOpen ? (
              <NewEventSheet
                onClose={() => setCreateOpen(false)}
                onCreate={(event) => {
                  setCustomEvents((current) => [event, ...current])
                  setCreateOpen(false)
                  setTab('explore')
                  setActiveEvent(event)
                }}
              />
            ) : null}
            {tourStep !== null ? (
              <TourOverlay
                step={tourStep}
                onSkip={() => setTourStep(null)}
                onNext={() => {
                  if (tourStep >= 2) setTourStep(null)
                  else setTourStep(tourStep + 1)
                }}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
