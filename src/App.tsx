import { useState } from 'react'
import SignIn from './auth/SignIn'
import { useSession } from './auth/useSession'
import { DISCLAIMER } from './engine'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const TABS = [
  { id: 'home', label: 'Home', icon: 'home', blurb: 'Days used and left in Schengen, the UK and Ireland.' },
  { id: 'trips', label: 'Trips', icon: 'flight_takeoff', blurb: 'Trip log and calendar.' },
  { id: 'check', label: 'Check', icon: 'fact_check', blurb: 'Check future dates before booking.' },
  { id: 'cities', label: 'Cities', icon: 'location_city', blurb: 'City checklists and plans.' },
  { id: 'people', label: 'People', icon: 'group', blurb: 'Contacts by city.' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function App() {
  const { session, loading } = useSession()

  if (!isSupabaseConfigured) return <NotConnected />
  if (loading) return <div className="min-h-dvh" aria-busy="true" />
  if (!session) return <SignIn />
  return <Shell />
}

/** Shown when the Supabase settings are missing (e.g. Cloudflare variables not set). */
function NotConnected() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <section className="rounded-3xl border border-line bg-card p-6">
        <h1 className="text-xl font-bold text-ink">Not connected yet</h1>
        <p className="mt-2 text-ink-soft">
          This copy of TK Travel is missing its Supabase settings, so sign-in is not available. Add
          VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then rebuild.
        </p>
      </section>
    </div>
  )
}

function Shell() {
  const [tab, setTab] = useState<TabId>('home')
  const current = TABS.find((t) => t.id === tab) ?? TABS[0]

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-end justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-ink-soft uppercase">TK Travel</p>
          <h1 className="text-2xl font-bold text-ink">{current.label}</h1>
        </div>
        <button
          type="button"
          onClick={() => supabase?.auth.signOut()}
          className="flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-sm font-bold text-ink-soft"
        >
          <span aria-hidden="true" className="material-symbols-outlined !text-[18px]">
            logout
          </span>
          Sign out
        </button>
      </header>

      <main className="flex-1 space-y-4 px-4 pb-28">
        <section className="rounded-2xl border border-line bg-card p-5">
          <p className="text-ink">{current.blurb}</p>
          <p className="mt-2 text-sm text-ink-soft">Coming soon in V1.</p>
        </section>

        {(tab === 'home' || tab === 'check') && (
          <p className="rounded-2xl bg-highlight/60 p-4 text-sm text-ink-soft">{DISCLAIMER}</p>
        )}
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="mx-auto flex max-w-md justify-between px-2 py-2">
          {TABS.map((t) => {
            const active = t.id === tab
            return (
              <li key={t.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold ${
                    active ? 'text-brand' : 'text-ink-soft'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined rounded-full px-4 py-0.5 ${active ? 'filled bg-highlight' : ''}`}
                  >
                    {t.icon}
                  </span>
                  {t.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
