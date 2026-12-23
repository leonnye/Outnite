export type Theme = 'light' | 'dark'
export type Tab = 'calendar' | 'map' | 'explore' | 'search'
export type RsvpStatus = 'interested' | 'going'
export type Category =
  | 'Food & drink'
  | 'Nightlife'
  | 'Fitness'
  | 'Music'
  | 'Culture'
  | 'Pop-ups'

export type Friend = {
  id: string
  name: string
  initials: string
  tone: string
}

export type OutniteEvent = {
  id: string
  title: string
  description: string
  category: Category
  cover: string
  hostName: string
  hostHandle: string
  venue: string
  neighborhood: string
  lat: number
  lng: number
  startsAt: string
  endsAt?: string
  priceLabel: string
  isFree: boolean
  interestCount: number
  friendIds: string[]
  friends?: Friend[]
  dressCode?: string
  doorNote?: string
}

export type Coords = {
  lat: number
  lng: number
}
