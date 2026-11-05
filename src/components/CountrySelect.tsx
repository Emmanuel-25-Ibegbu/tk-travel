import { COUNTRY_GROUPS, flag, zoneHint } from '../data/countries'
import { inputCls } from './ui'

export function CountrySelect({
  value,
  onChange,
  id,
  required,
}: {
  value: string
  onChange: (code: string) => void
  id?: string
  required?: boolean
}) {
  return (
    <>
      <select id={id} required={required} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">Choose a country</option>
        {COUNTRY_GROUPS.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.countries.map((c) => (
              <option key={c.code} value={c.code}>
                {flag(c.code)} {c.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {value && <p className="mt-1.5 text-sm text-ink-soft">{zoneHint(value)}</p>}
    </>
  )
}
