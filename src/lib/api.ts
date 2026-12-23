import type { Friend, OutniteEvent, RsvpStatus } from '../types'

export type SessionUser = {
  id: string
  displayName: string
  username: string
  neighborhood: string
  phone: string
  initials: string
  tone: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })
  const body = (await response.json().catch(() => ({}))) as T & {
    error?: string
    needsProfile?: boolean
  }
  if (!response.ok) {
    const error = new Error(body.error ?? 'Request failed') as Error & {
      status: number
      needsProfile?: boolean
    }
    error.status = response.status
    error.needsProfile = body.needsProfile
    throw error
  }
  return body
}

export function getHealth() {
  return request<{ ok: boolean }>('/api/health')
}

export function getMe() {
  return request<{ user: SessionUser }>('/api/me')
}

export function requestOtp(phone: string) {
  return request<{ ok: boolean; devCode?: string }>('/api/auth/request-otp', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  })
}

export function verifyOtp(payload: {
  phone: string
  code: string
  displayName?: string
  username?: string
  neighborhood?: string
}) {
  return request<{ user: SessionUser }>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function logout() {
  return request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' })
}

export function getEvents() {
  return request<{ events: OutniteEvent[]; rsvps: Record<string, RsvpStatus> }>('/api/events')
}

export function getFriends() {
  return request<{ friends: Array<Friend & { neighborhood?: string }> }>('/api/friends')
}

export function createEvent(payload: {
  title: string
  venue: string
  neighborhood: string
  category: string
  priceLabel: string
}) {
  return request<{ event: OutniteEvent }>('/api/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function setRsvp(eventId: string, status: RsvpStatus | null) {
  return request<{ event: OutniteEvent; rsvp: RsvpStatus | null }>(
    `/api/events/${encodeURIComponent(eventId)}/rsvp`,
    {
      method: 'POST',
      body: JSON.stringify({ status }),
    },
  )
}
