import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { NEIGHBORHOODS } from '../src/data/accra.ts'
import {
  db,
  initialsFor,
  linkSeedFriends,
  newId,
  newOtp,
  newToken,
  normalizeGhPhone,
  safeEqual,
  sha256,
} from './db.ts'

const PORT = Number(process.env.PORT ?? 8787)
const SESSION_DAYS = 30
const OTP_TTL_MS = 10 * 60 * 1000
const isProd = process.env.NODE_ENV === 'production'

type UserRow = {
  id: string
  phone_e164: string
  display_name: string
  username: string
  neighborhood: string
  avatar_tone: string
}

type EventRow = {
  id: string
  title: string
  description: string
  category: string
  cover_image_url: string
  host_name: string
  host_handle: string
  venue_name: string
  neighborhood: string
  latitude: number
  longitude: number
  starts_at: string
  ends_at: string | null
  price_label: string
  is_free: number
  interest_count: number
  dress_code: string | null
  door_note: string | null
}

function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  })
  res.end(payload)
}

function readCookie(req: IncomingMessage, name: string) {
  const header = req.headers.cookie
  if (!header) return null
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return null
}

function sessionCookie(token: string) {
  const maxAge = SESSION_DAYS * 24 * 60 * 60
  return `outnite_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`
}

function clearSessionCookie() {
  return 'outnite_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'
}

async function readJson(req: IncomingMessage) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  if (chunks.length === 0) return {}
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
}

function publicUser(user: UserRow) {
  return {
    id: user.id,
    displayName: user.display_name,
    username: user.username,
    neighborhood: user.neighborhood,
    phone: user.phone_e164.replace(/(\+233)(\d{2})\d{5}(\d{2})/, '$1 $2 *** **$3'),
    initials: initialsFor(user.display_name),
    tone: user.avatar_tone,
  }
}

function getUserFromRequest(req: IncomingMessage) {
  const token = readCookie(req, 'outnite_session')
  if (!token) return null
  const session = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?')
    .get(sha256(token)) as { user_id: string; expires_at: string } | undefined
  if (!session || session.expires_at < new Date().toISOString()) return null
  return db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id) as UserRow | undefined
}

function friendCards(userId: string, eventId: string) {
  return (
    db
      .prepare(
        `
        SELECT u.id, u.display_name AS name, u.avatar_tone AS tone
        FROM event_rsvps r
        JOIN friendships f
          ON f.friend_id = r.user_id
         AND f.user_id = ?
         AND f.status = 'accepted'
        JOIN users u ON u.id = r.user_id
        WHERE r.event_id = ?
        ORDER BY u.display_name
      `,
      )
      .all(userId, eventId) as { id: string; name: string; tone: string }[]
  ).map((friend) => ({
    id: friend.id,
    name: friend.name,
    initials: initialsFor(friend.name),
    tone: friend.tone,
  }))
}

function serializeEvent(row: EventRow, userId: string | null) {
  const friends = userId ? friendCards(userId, row.id) : []
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    cover: row.cover_image_url,
    hostName: row.host_name,
    hostHandle: row.host_handle,
    venue: row.venue_name,
    neighborhood: row.neighborhood,
    lat: row.latitude,
    lng: row.longitude,
    startsAt: row.starts_at,
    endsAt: row.ends_at ?? undefined,
    priceLabel: row.price_label,
    isFree: Boolean(row.is_free),
    interestCount: row.interest_count,
    friendIds: friends.map((friend) => friend.id),
    friends,
    dressCode: row.dress_code ?? undefined,
    doorNote: row.door_note ?? undefined,
  }
}

function listEvents(userId: string | null) {
  const rows = db
    .prepare(`SELECT * FROM events WHERE status = 'published' ORDER BY starts_at ASC`)
    .all() as EventRow[]
  const rsvps: Record<string, string> = {}
  if (userId) {
    const mine = db
      .prepare('SELECT event_id, rsvp_status FROM event_rsvps WHERE user_id = ?')
      .all(userId) as { event_id: string; rsvp_status: string }[]
    for (const row of mine) rsvps[row.event_id] = row.rsvp_status
  }
  return {
    events: rows.map((row) => serializeEvent(row, userId)),
    rsvps,
  }
}

function createSession(userId: string) {
  const token = newToken()
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    sha256(token),
    userId,
    expires,
  )
  return token
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? '127.0.0.1'}`)
    const user = getUserFromRequest(req) ?? null

    if (req.method === 'GET' && url.pathname === '/api/health') {
      send(res, 200, { ok: true })
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/request-otp') {
      const body = await readJson(req)
      const phone = normalizeGhPhone(String(body.phone ?? ''))
      if (!phone) {
        send(res, 400, { error: 'Enter a valid Ghana phone number.' })
        return
      }

      const existing = db
        .prepare('SELECT requested_at FROM otp_codes WHERE phone_e164 = ?')
        .get(phone) as { requested_at: string } | undefined
      if (existing && Date.now() - new Date(existing.requested_at).getTime() < 20_000) {
        send(res, 429, { error: 'Wait a few seconds before requesting another code.' })
        return
      }

      const code = newOtp()
      db.prepare(
        `
        INSERT INTO otp_codes (phone_e164, code_hash, expires_at, attempts, requested_at)
        VALUES (?, ?, ?, 0, ?)
        ON CONFLICT(phone_e164) DO UPDATE SET
          code_hash = excluded.code_hash,
          expires_at = excluded.expires_at,
          attempts = 0,
          requested_at = excluded.requested_at
      `,
      ).run(phone, sha256(code), new Date(Date.now() + OTP_TTL_MS).toISOString(), new Date().toISOString())

      console.log(`[otp] ${phone} -> ${code}`)
      send(res, 200, isProd ? { ok: true } : { ok: true, devCode: code })
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/verify-otp') {
      const body = await readJson(req)
      const phone = normalizeGhPhone(String(body.phone ?? ''))
      const code = String(body.code ?? '').trim()
      if (!phone || !/^\d{6}$/.test(code)) {
        send(res, 400, { error: 'Enter the 6-digit code.' })
        return
      }

      const otp = db
        .prepare('SELECT code_hash, expires_at, attempts FROM otp_codes WHERE phone_e164 = ?')
        .get(phone) as { code_hash: string; expires_at: string; attempts: number } | undefined
      if (!otp || otp.expires_at < new Date().toISOString()) {
        send(res, 400, { error: 'That code expired. Request a new one.' })
        return
      }
      if (otp.attempts >= 5) {
        send(res, 429, { error: 'Too many attempts. Request a new code.' })
        return
      }
      if (!safeEqual(otp.code_hash, sha256(code))) {
        db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE phone_e164 = ?').run(phone)
        send(res, 400, { error: 'That code is not correct.' })
        return
      }

      let account = db.prepare('SELECT * FROM users WHERE phone_e164 = ?').get(phone) as UserRow | undefined

      if (!account) {
        const displayName = String(body.displayName ?? '').trim()
        const username = String(body.username ?? '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '')
        const neighborhood = String(body.neighborhood ?? 'Osu')
        if (displayName.length < 2 || username.length < 3) {
          send(res, 409, { error: 'New accounts need a name and username.', needsProfile: true })
          return
        }
        const taken = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
        if (taken) {
          send(res, 409, { error: 'That username is taken.', needsProfile: true })
          return
        }
        const id = newId('user')
        db.prepare(
          `
          INSERT INTO users (id, phone_e164, phone_hash, display_name, username, neighborhood, avatar_tone, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        ).run(id, phone, sha256(phone), displayName, username, neighborhood, '#141413', new Date().toISOString())
        linkSeedFriends(id)
        account = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow
      }

      db.prepare('DELETE FROM otp_codes WHERE phone_e164 = ?').run(phone)
      const token = createSession(account.id)
      send(res, 200, { user: publicUser(account) }, { 'Set-Cookie': sessionCookie(token) })
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
      const token = readCookie(req, 'outnite_session')
      if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token))
      send(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() })
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/me') {
      if (!user) {
        send(res, 401, { error: 'Sign in required.' })
        return
      }
      send(res, 200, { user: publicUser(user) })
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/friends') {
      if (!user) {
        send(res, 401, { error: 'Sign in required.' })
        return
      }
      const friends = (
        db
          .prepare(
            `
            SELECT u.id, u.display_name AS name, u.avatar_tone AS tone, u.neighborhood
            FROM friendships f
            JOIN users u ON u.id = f.friend_id
            WHERE f.user_id = ? AND f.status = 'accepted'
            ORDER BY u.display_name
          `,
          )
          .all(user.id) as { id: string; name: string; tone: string; neighborhood: string }[]
      ).map((friend) => ({
        id: friend.id,
        name: friend.name,
        initials: initialsFor(friend.name),
        tone: friend.tone,
        neighborhood: friend.neighborhood,
      }))
      send(res, 200, { friends })
      return
    }

    if (req.method === 'GET' && url.pathname === '/api/events') {
      send(res, 200, listEvents(user?.id ?? null))
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/events') {
      if (!user) {
        send(res, 401, { error: 'Sign in required.' })
        return
      }
      const body = await readJson(req)
      const title = String(body.title ?? '').trim()
      const venue = String(body.venue ?? '').trim()
      const neighborhood = String(body.neighborhood ?? '')
      const category = String(body.category ?? '')
      const priceLabel = String(body.priceLabel ?? 'Free entry').trim() || 'Free entry'
      const hood = NEIGHBORHOODS.find((item) => item.name === neighborhood)
      if (title.length < 3 || venue.length < 2 || !hood || hood.name === 'All Accra') {
        send(res, 400, { error: 'Add a title, venue, and Accra neighborhood.' })
        return
      }

      const starts = new Date()
      starts.setHours(starts.getHours() + 4, 0, 0, 0)
      const id = newId('event')
      db.prepare(
        `
        INSERT INTO events (
          id, title, description, category, cover_image_url, host_user_id, host_name, host_handle,
          venue_name, neighborhood, latitude, longitude, starts_at, price_label, is_free,
          interest_count, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published', ?)
      `,
      ).run(
        id,
        title,
        String(body.description ?? 'A new plot posted from outnite.'),
        category,
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70',
        user.id,
        user.display_name,
        `@${user.username}`,
        venue,
        hood.name,
        hood.lat,
        hood.lng,
        starts.toISOString(),
        priceLabel,
        /free/i.test(priceLabel) ? 1 : 0,
        new Date().toISOString(),
      )
      db.prepare(
        'INSERT INTO event_rsvps (user_id, event_id, rsvp_status, updated_at) VALUES (?, ?, ?, ?)',
      ).run(user.id, id, 'going', new Date().toISOString())

      const created = db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow
      send(res, 201, { event: serializeEvent(created, user.id) })
      return
    }

    const rsvpMatch = url.pathname.match(/^\/api\/events\/([^/]+)\/rsvp$/)
    if (req.method === 'POST' && rsvpMatch) {
      if (!user) {
        send(res, 401, { error: 'Sign in required.' })
        return
      }
      const eventId = decodeURIComponent(rsvpMatch[1])
      const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId) as EventRow | undefined
      if (!event) {
        send(res, 404, { error: 'Event not found.' })
        return
      }

      const body = await readJson(req)
      const status = body.status == null ? null : String(body.status)
      if (status && status !== 'interested' && status !== 'going') {
        send(res, 400, { error: 'RSVP must be interested or going.' })
        return
      }

      const existing = db
        .prepare('SELECT rsvp_status FROM event_rsvps WHERE user_id = ? AND event_id = ?')
        .get(user.id, eventId) as { rsvp_status: string } | undefined

      if (!status) {
        if (existing) {
          db.prepare('DELETE FROM event_rsvps WHERE user_id = ? AND event_id = ?').run(user.id, eventId)
          db.prepare('UPDATE events SET interest_count = MAX(interest_count - 1, 0) WHERE id = ?').run(eventId)
        }
      } else if (!existing) {
        db.prepare(
          'INSERT INTO event_rsvps (user_id, event_id, rsvp_status, updated_at) VALUES (?, ?, ?, ?)',
        ).run(user.id, eventId, status, new Date().toISOString())
        db.prepare('UPDATE events SET interest_count = interest_count + 1 WHERE id = ?').run(eventId)
      } else {
        db.prepare(
          'UPDATE event_rsvps SET rsvp_status = ?, updated_at = ? WHERE user_id = ? AND event_id = ?',
        ).run(status, new Date().toISOString(), user.id, eventId)
      }

      const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId) as EventRow
      send(res, 200, {
        event: serializeEvent(updated, user.id),
        rsvp: status,
      })
      return
    }

    send(res, 404, { error: 'Not found.' })
  } catch (error) {
    console.error(error)
    send(res, 500, { error: 'Server error.' })
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`outnite api http://127.0.0.1:${PORT}`)
})
