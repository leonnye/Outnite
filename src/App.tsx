import { useEffect, useMemo, useState } from 'react'
import { AuthScreen } from './components/AuthScreen'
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
import { ACCRA_CENTER } from './data/accra'
import {
  createEvent,
  getEvents,
  getFriends,
  getMe,
  logout,
  setRsvp,
  type SessionUser,
} from './lib/api'
import type { Category, Coords, Friend, OutniteEvent, RsvpStatus, Tab, Theme } from './types'

const THEME_KEY = 'outnite-theme'

function readTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY)
  return stored === 'dark' ? 'dark' : 'light'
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
  const [user, setUser] = useState<SessionUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [events, setEvents] = useState<OutniteEvent[]>([])
  const [rsvps, setRsvps] = useState<Record<string, RsvpStatus>>({})
  const [friends, setFriends] = useState<Friend[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [activeEvent, setActiveEvent] = useState<OutniteEvent | null>(null)
  const [mapSelection, setMapSelection] = useState<OutniteEvent | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [userLocation, setUserLocation] = useState<Coords | null>(null)

  const origin = userLocation ?? ACCRA_CENTER
  const visibleEvents = useMemo(() => events, [events])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    getMe()
      .then((result) => setUser(result.user))
      .catch(() => setUser(null))
      .finally(() => setAuthReady(true))
  }, [])

  useEffect(() => {
    if (!user) return
    Promise.all([getEvents(), getFriends()])
      .then(([eventResult, friendResult]) => {
        setEvents(eventResult.events)
        setRsvps(eventResult.rsvps)
        setFriends(friendResult.friends)
        setLoadError(null)
      })
      .catch((error: Error) => setLoadError(error.message))
  }, [user])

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

  const refreshEvent = (event: OutniteEvent) => {
    setEvents((current) => current.map((item) => (item.id === event.id ? event : item)))
    setActiveEvent((current) => (current?.id === event.id ? event : current))
    setMapSelection((current) => (current?.id === event.id ? event : current))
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
        ) : !authReady ? (
          <div className="grid h-full place-items-center text-[14px] text-[var(--muted)]">Loading outnite...</div>
        ) : !user ? (
          <AuthScreen
            onSignedIn={(nextUser) => {
              setUser(nextUser)
            }}
          />
        ) : (
          <div className="relative h-full">
            {loadError ? (
              <div className="grid h-full place-items-center px-6 text-center text-[14px] text-[var(--muted)]">
                {loadError}
              </div>
            ) : null}
            {!loadError && tab === 'explore' ? (
              <ExploreScreen
                events={visibleEvents}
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
                profileInitials={user.initials}
              />
            ) : null}
            {!loadError && tab === 'map' ? (
              <MapScreen
                events={visibleEvents}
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
            {!loadError && tab === 'calendar' ? (
              <CalendarScreen
                events={visibleEvents}
                origin={origin}
                selectedDate={selectedDate}
                mineOnly={mineOnly}
                rsvps={rsvps}
                onSelectDate={setSelectedDate}
                onMineOnly={setMineOnly}
                onOpen={setActiveEvent}
              />
            ) : null}
            {!loadError && tab === 'search' ? (
              <SearchScreen
                events={visibleEvents}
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
                  void setRsvp(activeEvent.id, status).then((result) => {
                    refreshEvent(result.event)
                    setRsvps((current) => {
                      const next = { ...current }
                      if (!result.rsvp) delete next[activeEvent.id]
                      else next[activeEvent.id] = result.rsvp
                      return next
                    })
                  })
                }}
              />
            ) : null}

            {profileOpen ? (
              <ProfileSheet
                user={user}
                friends={friends}
                onClose={() => setProfileOpen(false)}
                onLogout={() => {
                  void logout().then(() => {
                    setProfileOpen(false)
                    setUser(null)
                    setEvents([])
                    setRsvps({})
                    setFriends([])
                  })
                }}
              />
            ) : null}
            {createOpen ? (
              <NewEventSheet
                onClose={() => setCreateOpen(false)}
                onCreate={(payload) => {
                  void createEvent(payload).then((result) => {
                    setEvents((current) => [result.event, ...current])
                    setRsvps((current) => ({ ...current, [result.event.id]: 'going' }))
                    setCreateOpen(false)
                    setTab('explore')
                    setActiveEvent(result.event)
                  })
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
