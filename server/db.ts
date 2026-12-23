import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { FRIENDS, SEED_EVENTS } from '../src/data/accra.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data')
mkdirSync(dataDir, { recursive: true })

export const db = new DatabaseSync(join(dataDir, 'outnite.db'))
db.exec(readFileSync(join(root, 'server', 'schema.sql'), 'utf8'))

const FRIEND_PHONES: Record<string, string> = {
  kwame: '+233241000001',
  ama: '+233241000002',
  efua: '+233241000003',
  kofi: '+233241000004',
  abena: '+233241000005',
  yaw: '+233241000006',
}

export function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

export function safeEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function newId(prefix: string) {
  return `${prefix}_${randomBytes(8).toString('hex')}`
}

export function newToken() {
  return randomBytes(32).toString('hex')
}

export function newOtp() {
  return String(randomInt(100000, 1000000))
}

export function normalizeGhPhone(input: string) {
  const digits = input.replace(/\D/g, '')
  if (digits.startsWith('233') && digits.length === 12) return `+${digits}`
  if (digits.startsWith('0') && digits.length === 10) return `+233${digits.slice(1)}`
  if (digits.length === 9) return `+233${digits}`
  return null
}

export function initialsFor(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || 'Y'
}

function nowIso() {
  return new Date().toISOString()
}

function seedIfNeeded() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number }
  if (userCount.count > 0) return

  const insertUser = db.prepare(`
    INSERT INTO users (id, phone_e164, phone_hash, display_name, username, neighborhood, avatar_tone, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertEvent = db.prepare(`
    INSERT INTO events (
      id, title, description, category, cover_image_url, host_user_id, host_name, host_handle,
      venue_name, neighborhood, latitude, longitude, starts_at, ends_at, price_label, is_free,
      interest_count, dress_code, door_note, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)
  `)
  const insertRsvp = db.prepare(`
    INSERT INTO event_rsvps (user_id, event_id, rsvp_status, updated_at)
    VALUES (?, ?, 'going', ?)
  `)

  const createdAt = nowIso()
  for (const friend of FRIENDS) {
    const phone = FRIEND_PHONES[friend.id]
    insertUser.run(
      friend.id,
      phone,
      sha256(phone),
      friend.name,
      friend.id,
      'Accra',
      friend.tone,
      createdAt,
    )
  }

  for (const event of SEED_EVENTS) {
    insertEvent.run(
      event.id,
      event.title,
      event.description,
      event.category,
      event.cover,
      null,
      event.hostName,
      event.hostHandle,
      event.venue,
      event.neighborhood,
      event.lat,
      event.lng,
      event.startsAt,
      event.endsAt ?? null,
      event.priceLabel,
      event.isFree ? 1 : 0,
      event.interestCount,
      event.dressCode ?? null,
      event.doorNote ?? null,
      createdAt,
    )
    for (const friendId of event.friendIds) {
      insertRsvp.run(friendId, event.id, createdAt)
    }
  }
}

export function linkSeedFriends(userId: string) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO friendships (user_id, friend_id, status, created_at)
    VALUES (?, ?, 'accepted', ?)
  `)
  const createdAt = nowIso()
  for (const friend of FRIENDS) {
    if (friend.id === userId) continue
    insert.run(userId, friend.id, createdAt)
    insert.run(friend.id, userId, createdAt)
  }
}

seedIfNeeded()
