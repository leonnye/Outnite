import type { Category, Friend, OutniteEvent } from '../types'

export const ACCRA_CENTER = { lat: 5.56, lng: -0.187 }

export const NEIGHBORHOODS = [
  { name: 'All Accra', lat: 5.56, lng: -0.187 },
  { name: 'Osu', lat: 5.5579, lng: -0.1818 },
  { name: 'East Legon', lat: 5.6358, lng: -0.1654 },
  { name: 'Labone', lat: 5.5762, lng: -0.1846 },
  { name: 'Labadi', lat: 5.5636, lng: -0.1384 },
  { name: 'North Ridge', lat: 5.5686, lng: -0.1972 },
  { name: 'Cantonments', lat: 5.5768, lng: -0.1745 },
  { name: 'Legon', lat: 5.6508, lng: -0.1869 },
] as const

export const CATEGORIES: Category[] = [
  'Food & drink',
  'Nightlife',
  'Fitness',
  'Music',
  'Culture',
  'Pop-ups',
]

export const FRIENDS: Friend[] = [
  { id: 'kwame', name: 'Kwame', initials: 'K', tone: '#c2410c' },
  { id: 'ama', name: 'Ama', initials: 'A', tone: '#0f766e' },
  { id: 'efua', name: 'Efua', initials: 'E', tone: '#7c3aed' },
  { id: 'kofi', name: 'Kofi', initials: 'K', tone: '#1d4ed8' },
  { id: 'abena', name: 'Abena', initials: 'A', tone: '#be185d' },
  { id: 'yaw', name: 'Yaw', initials: 'Y', tone: '#3f6212' },
]

function atOffset(dayOffset: number, hour: number, minute = 0) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export const SEED_EVENTS: OutniteEvent[] = [
  {
    id: 'vinyl-patio',
    title: 'Sunset Vinyl & Highlife on the Patio',
    description:
      'All-vinyl highlife and afrobeats on the patio. Come early for a seat, stay for the second set.',
    category: 'Music',
    cover:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=70',
    hostName: 'The Republic',
    hostHandle: '@republicbar',
    venue: 'The Republic Bar & Grill',
    neighborhood: 'Osu',
    lat: 5.5579,
    lng: -0.1818,
    startsAt: atOffset(0, 18),
    endsAt: atOffset(0, 22),
    priceLabel: 'Free entry',
    isFree: true,
    interestCount: 184,
    friendIds: ['ama', 'kwame', 'efua'],
    dressCode: 'Easy evening wear',
    doorNote: 'Patio fills up after 7',
  },
  {
    id: 'salsa-labone',
    title: 'Wednesday Salsa & Kizomba Social',
    description:
      'Beginner-friendly social with a short intro class, then open floor until late.',
    category: 'Nightlife',
    cover:
      'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=900&q=70',
    hostName: 'Afrikiko Nights',
    hostHandle: '@afrikiko',
    venue: 'Afrikiko Leisure Complex',
    neighborhood: 'Labone',
    lat: 5.5762,
    lng: -0.1846,
    startsAt: atOffset(1, 20),
    endsAt: atOffset(1, 23, 30),
    priceLabel: 'GHS 40',
    isFree: false,
    interestCount: 96,
    friendIds: ['kofi', 'abena'],
    dressCode: 'Dance shoes help',
    doorNote: 'Class starts at 8, social at 9',
  },
  {
    id: 'makers-market',
    title: 'Accra Makers & Art Pop-Up Market',
    description:
      'Local makers, prints, jewelry, and small plates in the Nubuke courtyard.',
    category: 'Pop-ups',
    cover:
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=900&q=70',
    hostName: 'Nubuke Foundation',
    hostHandle: '@nubuke',
    venue: 'Nubuke Foundation',
    neighborhood: 'East Legon',
    lat: 5.6358,
    lng: -0.1654,
    startsAt: atOffset(3, 13),
    endsAt: atOffset(3, 19),
    priceLabel: 'Free entry',
    isFree: true,
    interestCount: 412,
    friendIds: ['efua', 'yaw', 'ama'],
    doorNote: 'Best before 4, when the courtyard is cooler',
  },
  {
    id: 'jazz-ridge',
    title: 'Live Jazz & Palm Wine Sessions',
    description:
      'A seated jazz set with palm wine, small chops, and a late encore.',
    category: 'Music',
    cover:
      'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=900&q=70',
    hostName: '+233 Jazz Bar',
    hostHandle: '@233jazz',
    venue: '+233 Jazz Bar & Grill',
    neighborhood: 'North Ridge',
    lat: 5.5686,
    lng: -0.1972,
    startsAt: atOffset(2, 20),
    endsAt: atOffset(2, 23, 30),
    priceLabel: 'GHS 100',
    isFree: false,
    interestCount: 275,
    friendIds: ['kwame', 'kofi'],
    dressCode: 'Smart casual',
    doorNote: 'Tables go first, arrive before 8:30',
  },
  {
    id: 'laboma-bonfire',
    title: 'Sunday Beach Bonfire & Amapiano',
    description:
      'Sunset into night on Labadi sand. Amapiano, grills, and a late swim if the tide is kind.',
    category: 'Nightlife',
    cover:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=70',
    hostName: 'Laboma Beach',
    hostHandle: '@laboma',
    venue: 'Laboma Beach Resort',
    neighborhood: 'Labadi',
    lat: 5.5636,
    lng: -0.1384,
    startsAt: atOffset(5, 17),
    endsAt: atOffset(5, 23),
    priceLabel: 'GHS 80',
    isFree: false,
    interestCount: 530,
    friendIds: ['ama', 'abena', 'yaw', 'kofi'],
    dressCode: 'Beach to night',
    doorNote: 'Gate list closes at 8',
  },
  {
    id: 'osu-food-crawl',
    title: 'Osu Night Food & Kelewele Crawl',
    description:
      'A walking crawl through Oxford Street: kelewele, grilled tilapia, and a last stop for sobolo.',
    category: 'Food & drink',
    cover:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=70',
    hostName: 'Osu Food Club',
    hostHandle: '@osufoodclub',
    venue: 'Osu Oxford Street Food Court',
    neighborhood: 'Osu',
    lat: 5.5564,
    lng: -0.1825,
    startsAt: atOffset(4, 19),
    endsAt: atOffset(4, 22),
    priceLabel: 'Free entry',
    isFree: true,
    interestCount: 148,
    friendIds: ['efua', 'kwame'],
    doorNote: 'Meet at the food court entrance',
  },
  {
    id: 'labadi-run',
    title: 'Labadi Sunrise Beach Run & Mobility',
    description:
      'Easy 5K on the sand, then stretch and coconut water. All paces welcome.',
    category: 'Fitness',
    cover:
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=900&q=70',
    hostName: 'La Run Club',
    hostHandle: '@larunclub',
    venue: 'Labadi Beach Front',
    neighborhood: 'Labadi',
    lat: 5.5608,
    lng: -0.1449,
    startsAt: atOffset(6, 6, 15),
    endsAt: atOffset(6, 8),
    priceLabel: 'Free entry',
    isFree: true,
    interestCount: 89,
    friendIds: ['yaw'],
    dressCode: 'Trainers that can take sand',
    doorNote: 'Warm-up starts at 6:15 sharp',
  },
  {
    id: 'gallery-night',
    title: 'Gallery Night: Unbound Exhibition',
    description:
      'Opening night for a group show. Walkthrough at 7, then drinks in the courtyard.',
    category: 'Culture',
    cover:
      'https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?auto=format&fit=crop&w=900&q=70',
    hostName: 'Front/Back Accra',
    hostHandle: '@frontbackaccra',
    venue: 'Front/Back Accra',
    neighborhood: 'Osu',
    lat: 5.5535,
    lng: -0.1789,
    startsAt: atOffset(2, 18, 30),
    endsAt: atOffset(2, 21, 30),
    priceLabel: 'Free entry',
    isFree: true,
    interestCount: 219,
    friendIds: ['ama', 'efua'],
    dressCode: 'Come as you are',
  },
  {
    id: 'legon-trivia',
    title: 'Campus Trivia & Jollof Night',
    description:
      'Teams of four, Ghana music rounds, and jollof after the last question.',
    category: 'Food & drink',
    cover:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=70',
    hostName: 'Legon Social',
    hostHandle: '@legonsocial',
    venue: 'Night Market, University of Ghana',
    neighborhood: 'Legon',
    lat: 5.6508,
    lng: -0.1869,
    startsAt: atOffset(3, 18, 30),
    endsAt: atOffset(3, 21, 30),
    priceLabel: 'GHS 30',
    isFree: false,
    interestCount: 164,
    friendIds: ['kofi', 'yaw', 'abena'],
    doorNote: 'Register a team at the gate',
  },
  {
    id: 'cantonments-brunch',
    title: 'Cantonments Courtyard Brunch',
    description:
      'Slow Saturday brunch with fresh juice, eggs, and a courtyard playlist.',
    category: 'Food & drink',
    cover:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=70',
    hostName: 'Courtyard Accra',
    hostHandle: '@courtyardaccra',
    venue: 'Cantonments Courtyard',
    neighborhood: 'Cantonments',
    lat: 5.5768,
    lng: -0.1745,
    startsAt: atOffset(4, 11),
    endsAt: atOffset(4, 15),
    priceLabel: 'GHS 120',
    isFree: false,
    interestCount: 73,
    friendIds: ['ama'],
    dressCode: 'Daytime casual',
  },
]
