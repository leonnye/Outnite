import { motion } from 'framer-motion'

type Props = {
  onEnter: () => void
  onTour: () => void
  onMap: () => void
}

export function SplashScreen({ onEnter, onTour, onMap }: Props) {
  return (
    <div className="relative flex h-full min-h-[100dvh] flex-col overflow-hidden bg-[#0b0a09] px-6 pb-8 pt-16 text-[#f5f0e6] md:min-h-full">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(234,88,12,0.28),transparent_36%)]" />
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <motion.img
          src="/app-icon.jpeg"
          alt="outnite"
          className="h-28 w-28 rounded-[34px] object-cover shadow-[0_20px_60px_rgba(234,88,12,0.25)]"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        />
        <p className="mt-8 text-[11px] font-semibold tracking-[0.22em] text-[#f97316]">
          OFF YOUR SCREEN · IN THE MIX
        </p>
        <h1 className="font-display mt-3 text-5xl font-extrabold lowercase tracking-[-0.06em]">
          outnite
        </h1>
        <p className="mt-4 max-w-[280px] text-[15px] leading-6 text-[#c4bbb0]">
          See which friends are pulling up to nearby concerts, pop-ups, and hangouts in Accra.
        </p>
      </div>
      <div className="relative space-y-3">
        <button
          type="button"
          onClick={onEnter}
          className="w-full rounded-full bg-[#f5f0e6] py-4 text-[15px] font-semibold text-[#141413]"
        >
          Enter outnite
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onTour}
            className="rounded-full border border-white/15 py-3 text-[13px] font-semibold"
          >
            3-step tour
          </button>
          <button
            type="button"
            onClick={onMap}
            className="rounded-full border border-white/15 py-3 text-[13px] font-semibold"
          >
            Accra live map
          </button>
        </div>
      </div>
    </div>
  )
}
