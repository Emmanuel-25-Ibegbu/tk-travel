/**
 * Sign-in hero: a magenta panel with a curved bottom edge, a line-drawn globe,
 * a plane on a dotted orbit, and zone labels pointing at the globe, so anyone
 * who opens the app sees straight away that it is about travel day limits.
 * Pure SVG + HTML, no image files.
 */
import { Icon } from './ui'

const CREAM = '#FFF7E6'

const CHIPS = [
  { label: 'Schengen 90/180', colour: '#801352', style: { top: '4%', right: '0%' } },
  { label: 'UK', colour: '#1E4E8C', style: { top: '29%', left: '0%' } },
  { label: 'Ireland', colour: '#0F766E', style: { bottom: '9%', left: '3%' } },
]

export function GlobeHero() {
  return (
    <div
      className="relative overflow-hidden bg-brand px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-12 text-white"
      style={{ borderBottomLeftRadius: '50% 12%', borderBottomRightRadius: '50% 12%' }}
    >
      <p className="text-xs font-bold tracking-[0.16em] text-cream/80 uppercase">TK Travel</p>
      <h1 className="mt-2 text-[34px] leading-[1.1] font-bold">
        Your travel days,
        <br />
        sorted.
      </h1>

      <div className="relative mx-auto mt-5 aspect-[4/3] w-full max-w-[340px]" aria-hidden="true">
        <svg viewBox="0 0 320 240" className="absolute inset-0 h-full w-full">
          <defs>
            <clipPath id="globe-clip">
              <circle cx="170" cy="125" r="70" />
            </clipPath>
          </defs>

          {/* orbit behind the globe */}
          <ellipse
            cx="170"
            cy="125"
            rx="122"
            ry="34"
            transform="rotate(-14 170 125)"
            fill="none"
            stroke={CREAM}
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />

          {/* globe */}
          <circle cx="170" cy="125" r="70" fill={CREAM} fillOpacity="0.12" />
          <g clipPath="url(#globe-clip)" fill="none" stroke={CREAM} strokeOpacity="0.55" strokeWidth="1.5">
            <ellipse cx="170" cy="125" rx="24" ry="70" />
            <ellipse cx="170" cy="125" rx="48" ry="70" />
            <line x1="170" y1="55" x2="170" y2="195" />
            <path d="M100 125 Q170 140 240 125" />
            <path d="M106 90 Q170 102 234 90" />
            <path d="M106 160 Q170 172 234 160" />
            <path d="M126 66 Q170 74 214 66" />
            <path d="M126 184 Q170 192 214 184" />
          </g>
          <circle cx="170" cy="125" r="70" fill="none" stroke={CREAM} strokeWidth="2.5" />

          {/* dotted pointers from the labels to places on the globe */}
          <g fill="none" stroke={CREAM} strokeWidth="1.5" strokeDasharray="3 4" strokeOpacity="0.9">
            <path d="M238 38 Q214 62 184 96" />
            <path d="M54 84 Q104 70 150 86" />
            <path d="M60 188 Q92 130 136 94" />
          </g>
          <g stroke={CREAM} strokeWidth="2">
            <circle cx="184" cy="97" r="6" fill={CREAM} />
            <circle cx="184" cy="97" r="2.5" fill="#801352" stroke="none" />
            <circle cx="151" cy="86" r="5" fill="#1E4E8C" />
            <circle cx="136" cy="94" r="5" fill="#0F766E" />
          </g>
        </svg>

        {/* plane on the orbit */}
        <span className="absolute text-cream" style={{ left: '86%', top: '33%', transform: 'rotate(-30deg)' }}>
          <Icon name="flight" filled className="!text-[26px]" />
        </span>

        {CHIPS.map((c) => (
          <span
            key={c.label}
            className="absolute flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-ink shadow-sm"
            style={c.style}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: c.colour }} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  )
}
