import type { Friend } from '../types'

type Props = {
  friends: Friend[]
  size?: number
}

export function AvatarStack({ friends, size = 22 }: Props) {
  if (friends.length === 0) return null

  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="flex items-center">
        {friends.slice(0, 3).map((friend, index) => (
          <span
            key={friend.id}
            className="grid place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-[var(--card)]"
            style={{
              width: size,
              height: size,
              background: friend.tone,
              marginLeft: index === 0 ? 0 : -8,
              zIndex: 3 - index,
            }}
          >
            {friend.initials}
          </span>
        ))}
      </div>
      <p className="truncate text-[12px] text-[var(--muted)]">
        {friends
          .slice(0, 2)
          .map((friend) => friend.name)
          .join(', ')}
        {friends.length > 2 ? ` +${friends.length - 2}` : ''}
      </p>
    </div>
  )
}
