import type { Coords, Friend, OutniteEvent } from '../types'
import { FRIENDS } from '../data/accra'

export function haversineKm(from: Coords, to: Coords) {
  const toRad = (value: number) => (value * Math.PI) / 180
  const dLat = toRad(to.lat - from.lat)
  const dLng = toRad(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

export function formatWhen(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)
  const startOfEvent = new Date(date)
  startOfEvent.setHours(0, 0, 0, 0)
  const dayDiff = Math.round(
    (startOfEvent.getTime() - startOfToday.getTime()) / 86_400_000,
  )

  const time = date.toLocaleTimeString('en-GH', {
    hour: 'numeric',
    minute: date.getMinutes() ? '2-digit' : undefined,
  })

  if (dayDiff === 0) return `Today, ${time}`
  if (dayDiff === 1) return `Tomorrow, ${time}`
  const weekday = date.toLocaleDateString('en-GH', { weekday: 'short' })
  return `${weekday}, ${time}`
}

export function formatDayLabel(date: Date) {
  return date.toLocaleDateString('en-GH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function sameDay(iso: string, date: Date) {
  const eventDate = new Date(iso)
  return (
    eventDate.getFullYear() === date.getFullYear() &&
    eventDate.getMonth() === date.getMonth() &&
    eventDate.getDate() === date.getDate()
  )
}

export function friendsFor(event: OutniteEvent): Friend[] {
  if (event.friends) return event.friends
  return event.friendIds
    .map((id) => FRIENDS.find((friend) => friend.id === id))
    .filter((friend): friend is Friend => Boolean(friend))
}

export function mapsUrl(event: OutniteEvent) {
  return `https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}`
}

export function whatsappUrl(event: OutniteEvent) {
  const text = `Pull up to ${event.title} at ${event.venue}, ${event.neighborhood}. ${formatWhen(event.startsAt)}.`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
