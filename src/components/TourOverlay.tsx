type Props = {
  step: number
  onNext: () => void
  onSkip: () => void
}

const STEPS = [
  {
    title: 'Less scrolling. More living.',
    body: 'Outnite shows what is actually happening nearby this week, then gets out of the way.',
  },
  {
    title: "See who's pulling up.",
    body: 'Friend faces on a plan beat another quiet group chat poll.',
  },
  {
    title: 'Tap Interested. Pull up.',
    body: 'Save the plan, send one WhatsApp link, and meet in real life.',
  },
]

export function TourOverlay({ step, onNext, onSkip }: Props) {
  const current = STEPS[step]

  return (
    <div className="absolute inset-0 z-[1300] flex flex-col bg-[var(--canvas)] px-6 pb-8 pt-10">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl lowercase">outnite</p>
        <button type="button" onClick={onSkip} className="text-[13px] font-semibold text-[var(--muted)]">
          Skip
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <p className="font-mono text-[12px] text-[var(--flame)]">0{step + 1} / 03</p>
        <h2 className="font-display mt-4 text-4xl leading-none tracking-[-0.05em]">{current.title}</h2>
        <p className="mt-4 text-[16px] leading-7 text-[var(--muted)]">{current.body}</p>
      </div>
      <button
        type="button"
        onClick={onNext}
        className="w-full rounded-full bg-[var(--ink)] py-4 text-[15px] font-semibold text-[var(--canvas)]"
      >
        {step === STEPS.length - 1 ? 'Start exploring' : 'Next'}
      </button>
    </div>
  )
}
