import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { LocateFixed } from 'lucide-react'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import { ACCRA_CENTER, NEIGHBORHOODS } from '../../data/accra'
import type { Coords, OutniteEvent } from '../../types'
import { formatDistance, haversineKm } from '../../lib/format'

type Props = {
  events: OutniteEvent[]
  origin: Coords
  neighborhood: string
  selected: OutniteEvent | null
  userLocation: Coords | null
  onNeighborhood: (value: string) => void
  onSelect: (event: OutniteEvent) => void
  onOpen: (event: OutniteEvent) => void
  onLocate: () => void
}

export function MapScreen({
  events,
  origin,
  neighborhood,
  selected,
  userLocation,
  onNeighborhood,
  onSelect,
  onOpen,
  onLocate,
}: Props) {
  const visible = useMemo(
    () =>
      events.filter(
        (event) => neighborhood === 'All Accra' || event.neighborhood === neighborhood,
      ),
    [events, neighborhood],
  )

  const focus = NEIGHBORHOODS.find((item) => item.name === neighborhood) ?? ACCRA_CENTER
  const tiles = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

  return (
    <div className="relative h-full">
      <MapContainer
        center={[ACCRA_CENTER.lat, ACCRA_CENTER.lng]}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url={tiles}
        />
        <FlyTo lat={focus.lat} lng={focus.lng} />
        {visible.map((event) => (
          <Marker
            key={event.id}
            position={[event.lat, event.lng]}
            icon={pinIcon(event, selected?.id === event.id)}
            eventHandlers={{ click: () => onSelect(event) }}
          />
        ))}
        {userLocation ? (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={L.divIcon({
              className: 'outnite-pin',
              html: '<div class="user-beacon"></div>',
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })}
          />
        ) : null}
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] px-4 pt-5" style={{ background: 'var(--map-fade)' }}>
        <div className="pointer-events-auto no-scrollbar flex gap-2 overflow-x-auto pb-8">
          {NEIGHBORHOODS.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onNeighborhood(item.name)}
              className={`shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold shadow-[var(--shadow)] ${
                neighborhood === item.name
                  ? 'bg-[var(--ink)] text-[var(--canvas)]'
                  : 'bg-[var(--card)] text-[var(--ink)]'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onLocate}
        className="glass absolute bottom-28 right-4 z-[500] grid h-11 w-11 place-items-center rounded-full"
        aria-label="Use my location"
      >
        <LocateFixed size={18} />
      </button>

      {selected ? (
        <button
          type="button"
          onClick={() => onOpen(selected)}
          className="absolute inset-x-4 bottom-24 z-[500] flex items-center gap-3 rounded-[24px] bg-[var(--card)] p-3 text-left shadow-[var(--shadow)]"
        >
          <img src={selected.cover} alt="" className="h-14 w-14 rounded-[16px] object-cover" />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold">{selected.title}</p>
            <p className="mt-1 text-[12px] text-[var(--muted)]">
              {selected.venue} · {formatDistance(haversineKm(origin, selected))}
            </p>
          </div>
        </button>
      ) : null}
    </div>
  )
}

function FlyTo({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo([lat, lng], 14, { duration: 0.8 })
  }, [lat, lng, map])
  return null
}

function pinIcon(event: OutniteEvent, active: boolean) {
  return L.divIcon({
    className: 'outnite-pin',
    html: `<div class="pin-card${active ? ' is-active' : ''}">${event.category} · ${event.interestCount}</div>`,
    iconSize: [120, 32],
    iconAnchor: [60, 16],
  })
}
