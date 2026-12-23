import { useState, type FormEvent } from 'react'
import { NEIGHBORHOODS } from '../data/accra'
import { requestOtp, verifyOtp, type SessionUser } from '../lib/api'

type Props = {
  onSignedIn: (user: SessionUser) => void
}

export function AuthScreen({ onSignedIn }: Props) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [devCode, setDevCode] = useState<string | null>(null)
  const [needsProfile, setNeedsProfile] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [neighborhood, setNeighborhood] = useState('Osu')
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const sendCode = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await requestOtp(phone)
      setDevCode(result.devCode ?? null)
      setStep('code')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send a code.')
    } finally {
      setBusy(false)
    }
  }

  const confirmCode = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await verifyOtp({
        phone,
        code,
        displayName: needsProfile ? displayName : undefined,
        username: needsProfile ? username : undefined,
        neighborhood: needsProfile ? neighborhood : undefined,
      })
      onSignedIn(result.user)
    } catch (err) {
      const next = err as Error & { needsProfile?: boolean }
      if (next.needsProfile) setNeedsProfile(true)
      setError(next.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full flex-col bg-[var(--canvas)] px-6 pb-8 pt-12">
      <p className="font-display text-3xl lowercase tracking-[-0.05em]">outnite</p>
      <h1 className="font-display mt-8 text-4xl leading-none tracking-[-0.05em]">
        {step === 'phone' ? 'Sign in with your number' : 'Enter your code'}
      </h1>
      <p className="mt-3 text-[15px] leading-6 text-[var(--muted)]">
        Ghana numbers only. Your circle stays private, and plans stay on outnite.
      </p>

      {step === 'phone' ? (
        <form onSubmit={sendCode} className="mt-8 space-y-3">
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="024 000 0000"
            inputMode="tel"
            className="w-full rounded-[18px] bg-[var(--card)] px-4 py-4 outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--ink)] py-4 text-[15px] font-semibold text-[var(--canvas)]"
          >
            {busy ? 'Sending...' : 'Send code'}
          </button>
        </form>
      ) : (
        <form onSubmit={confirmCode} className="mt-8 space-y-3">
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="6-digit code"
            inputMode="numeric"
            className="w-full rounded-[18px] bg-[var(--card)] px-4 py-4 outline-none"
          />
          {devCode ? (
            <p className="font-mono text-[13px] text-[var(--flame)]">Local code: {devCode}</p>
          ) : null}
          {needsProfile ? (
            <>
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Display name"
                className="w-full rounded-[18px] bg-[var(--card)] px-4 py-4 outline-none"
              />
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="username"
                className="w-full rounded-[18px] bg-[var(--card)] px-4 py-4 outline-none"
              />
              <select
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
                className="w-full rounded-[18px] bg-[var(--card)] px-4 py-4 outline-none"
              >
                {NEIGHBORHOODS.filter((item) => item.name !== 'All Accra').map((item) => (
                  <option key={item.name}>{item.name}</option>
                ))}
              </select>
            </>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--ink)] py-4 text-[15px] font-semibold text-[var(--canvas)]"
          >
            {busy ? 'Checking...' : needsProfile ? 'Create account' : 'Continue'}
          </button>
        </form>
      )}

      {error ? <p className="mt-4 text-[13px] text-[var(--flame)]">{error}</p> : null}
    </div>
  )
}
