import { X } from 'lucide-react'
import { FRIENDS } from '../data/accra'

type Props = {
  onClose: () => void
}

export function ProfileSheet({ onClose }: Props) {
  return (
    <div className="absolute inset-0 z-[1300] bg-black/30" onClick={onClose}>
      <div
        className="absolute inset-x-0 bottom-0 rounded-t-[32px] bg-[var(--canvas)] px-5 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--line)]" />
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-2xl tracking-[-0.04em]">Your circle</p>
            <p className="text-[13px] text-[var(--muted)]">Friends already on outnite in Accra</p>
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
          {FRIENDS.map((friend) => (
            <div key={friend.id} className="flex items-center gap-3 rounded-[20px] bg-[var(--card)] p-3">
              <span
                className="grid h-10 w-10 place-items-center rounded-full text-[13px] font-bold text-white"
                style={{ background: friend.tone }}
              >
                {friend.initials}
              </span>
              <div>
                <p className="font-semibold">{friend.name}</p>
                <p className="text-[12px] text-[var(--muted)]">Pulling up around Accra</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
