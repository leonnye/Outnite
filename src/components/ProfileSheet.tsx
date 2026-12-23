import { X } from 'lucide-react'
import type { Friend } from '../types'
import type { SessionUser } from '../lib/api'

type Props = {
  user: SessionUser
  friends: Friend[]
  onClose: () => void
  onLogout: () => void
}

export function ProfileSheet({ user, friends, onClose, onLogout }: Props) {
  return (
    <div className="absolute inset-0 z-[1300] bg-black/30" onClick={onClose}>
      <div
        className="absolute inset-x-0 bottom-0 max-h-[86%] overflow-y-auto rounded-t-[32px] bg-[var(--canvas)] px-5 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--line)]" />
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-2xl tracking-[-0.04em]">{user.displayName}</p>
            <p className="text-[13px] text-[var(--muted)]">
              @{user.username} · {user.neighborhood} · {user.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-[var(--chip)]"
            aria-label="Close profile"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-5 space-y-3">
          {friends.map((friend) => (
            <div key={friend.id} className="flex items-center gap-3 rounded-[20px] bg-[var(--card)] p-3">
              <span
                className="grid h-10 w-10 place-items-center rounded-full text-[13px] font-bold text-white"
                style={{ background: friend.tone }}
              >
                {friend.initials}
              </span>
              <div>
                <p className="font-semibold">{friend.name}</p>
                <p className="text-[12px] text-[var(--muted)]">On outnite in Accra</p>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-5 w-full rounded-full bg-[var(--chip)] py-3 text-[14px] font-semibold"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
