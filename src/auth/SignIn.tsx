import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

const CODE_LENGTH = 6
const RESEND_SECONDS = 60

interface AuthErrorLike {
  code?: string
  status?: number
  message: string
}

/** Turns Supabase's error into a plain sentence for Tara. */
function friendlyError(err: AuthErrorLike, stage: 'send' | 'verify'): string {
  const code = err.code ?? ''
  const msg = err.message.toLowerCase()
  if (code.startsWith('over_') || err.status === 429 || msg.includes('security purposes')) {
    return 'Too many tries. Wait a minute, then try again.'
  }
  if (code === 'signup_disabled' || code === 'otp_disabled' || msg.includes('signups not allowed')) {
    return 'This email address is not set up for TK Travel.'
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'No internet connection. Check it and try again.'
  }
  if (stage === 'send') {
    return code === 'email_address_invalid' || msg.includes('invalid')
      ? 'That email address does not look right.'
      : 'The code could not be sent. Please try again.'
  }
  return 'That code is wrong or has expired. Use the newest email, or send a new code.'
}

export default function SignIn() {
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorDetail, setErrorDetail] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)
  const codeInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  useEffect(() => {
    if (step === 'code') codeInput.current?.focus()
  }, [step])

  async function sendCode(event?: FormEvent) {
    event?.preventDefault()
    if (!supabase || busy) return
    setBusy(true)
    setError(null)
    setErrorDetail(null)
    const { error: err } = await supabase.auth.signInWithOtp({ email: email.trim() })
    setBusy(false)
    if (err) {
      setError(friendlyError(err, 'send'))
      setErrorDetail([err.code, err.message].filter(Boolean).join(': '))
      return
    }
    setCode('')
    setStep('code')
    setResendIn(RESEND_SECONDS)
  }

  async function verify(token: string) {
    if (!supabase || busy) return
    setBusy(true)
    setError(null)
    setErrorDetail(null)
    const { error: err } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'email' })
    setBusy(false)
    if (err) {
      setError(friendlyError(err, 'verify'))
      setErrorDetail([err.code, err.message].filter(Boolean).join(': '))
      setCode('')
      codeInput.current?.focus()
    }
    // On success the session changes and the app swaps this screen out.
  }

  function onCodeChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setCode(digits)
    if (digits.length === CODE_LENGTH) void verify(digits)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-8">
      <section className="rounded-3xl border border-line bg-card px-6 py-8 text-center">
        <img src="/icon.svg" alt="" className="mx-auto h-16 w-16 rounded-2xl" />
        <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-highlight px-3 py-1 text-xs font-bold tracking-[0.12em] text-brand uppercase">
          <span aria-hidden="true" className="material-symbols-outlined !text-[16px]">
            lock
          </span>
          Private
        </p>
        <h1 className="mt-3 text-3xl font-bold text-ink">Welcome back</h1>
        <p className="mt-2 text-ink-soft">Your trips, day counts and city plans.</p>
      </section>

      <section className="rounded-3xl border border-line bg-card p-6">
        {step === 'email' ? (
          <form onSubmit={sendCode} className="space-y-4">
            <label className="block">
              <span className="text-sm font-bold text-ink">Email</span>
              <span className="mt-2 flex items-center gap-3 rounded-2xl border border-line bg-cream/60 px-4 focus-within:border-brand">
                <span aria-hidden="true" className="material-symbols-outlined text-ink-soft">
                  mail
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent py-3.5 text-base text-ink outline-none placeholder:text-ink-soft/60"
                />
              </span>
            </label>
            <p className="text-sm text-ink-soft">We'll email you a 6-digit code. No password needed.</p>
            <button
              type="submit"
              disabled={busy || !email.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-bold text-white disabled:opacity-50"
            >
              {busy ? 'Sending…' : 'Send code'}
              <span aria-hidden="true" className="material-symbols-outlined">
                arrow_forward
              </span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0 text-sm text-ink-soft">
                Code sent to <span className="font-bold break-all text-ink">{email.trim()}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep('email')
                  setError(null)
                }}
                className="flex shrink-0 items-center gap-1 text-sm font-bold text-brand"
              >
                <span aria-hidden="true" className="material-symbols-outlined !text-[18px]">
                  arrow_back
                </span>
                Change
              </button>
            </div>

            <label className="block">
              <span className="text-sm font-bold text-ink">Enter the 6-digit code</span>
              <span className="relative mt-2 grid grid-cols-6 gap-2">
                {Array.from({ length: CODE_LENGTH }, (_, i) => {
                  const filled = i < code.length
                  const current = i === Math.min(code.length, CODE_LENGTH - 1)
                  return (
                    <span
                      key={i}
                      aria-hidden="true"
                      className={`flex h-14 items-center justify-center rounded-2xl border text-2xl font-bold text-ink ${
                        current && !busy ? 'border-brand ring-2 ring-highlight' : 'border-line'
                      } ${filled ? 'bg-card' : 'bg-cream/60'}`}
                    >
                      {code[i] ?? ''}
                    </span>
                  )
                })}
                <input
                  ref={codeInput}
                  value={code}
                  onChange={(e) => onCodeChange(e.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={CODE_LENGTH}
                  aria-label="6-digit code"
                  disabled={busy}
                  className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0"
                />
              </span>
            </label>

            <button
              type="button"
              onClick={() => verify(code)}
              disabled={busy || code.length !== CODE_LENGTH}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 font-bold text-white disabled:opacity-50"
            >
              {busy ? 'Checking…' : 'Sign in'}
              <span aria-hidden="true" className="material-symbols-outlined">
                arrow_forward
              </span>
            </button>

            <p className="text-center text-sm text-ink-soft">
              {resendIn > 0 ? (
                <>No email? You can send a new code in {resendIn}s.</>
              ) : (
                <button type="button" onClick={() => sendCode()} disabled={busy} className="font-bold text-brand">
                  Send a new code
                </button>
              )}
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-over-bg p-3 text-sm font-medium text-over">
            <span aria-hidden="true" className="material-symbols-outlined !text-[20px]">
              error
            </span>
            <span>
              {error}
              {errorDetail && <span className="mt-1 block text-xs font-normal opacity-80">Details: {errorDetail}</span>}
            </span>
          </p>
        )}
      </section>
    </div>
  )
}
