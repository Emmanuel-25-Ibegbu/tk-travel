/** Country list for pickers. Names come from the browser (Intl), so no big name table is needed. */
import { visaRules, zoneOf } from '../engine'

const CODES = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM ' +
  'FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM ' +
  'JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO ' +
  'MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT ' +
  'PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL ' +
  'TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ')

let displayNames: Intl.DisplayNames | null = null
try {
  displayNames = new Intl.DisplayNames(['en'], { type: 'region' })
} catch {
  displayNames = null
}

export function countryName(code: string): string {
  const c = code.toUpperCase()
  try {
    return displayNames?.of(c) ?? c
  } catch {
    return c
  }
}

/** 🇫🇷-style flag from a 2-letter code (shows as letters on systems without flag emoji). */
export function flag(code: string): string {
  return code
    .toUpperCase()
    .replace(/[A-Z]/g, (ch) => String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 65))
}

export interface Country {
  code: string
  name: string
}

const byName = (a: Country, b: Country) => a.name.localeCompare(b.name)
const all: Country[] = CODES.map((code) => ({ code, name: countryName(code) })).sort(byName)

/** Grouped for a <select>: Schengen first, then UK & Ireland, then everything else. */
export const COUNTRY_GROUPS: Array<{ label: string; countries: Country[] }> = [
  { label: 'Schengen Area', countries: all.filter((c) => zoneOf(c.code) === 'schengen') },
  { label: 'UK and Ireland', countries: all.filter((c) => zoneOf(c.code) === 'uk' || zoneOf(c.code) === 'ireland') },
  { label: 'Other countries', countries: all.filter((c) => zoneOf(c.code) === 'other') },
]

/** One-line hint shown under a country picker. */
export function zoneHint(code: string): string {
  if (!code) return ''
  const zone = zoneOf(code)
  const note = visaRules.notInSchengen[code.toUpperCase()]
  if (zone === 'schengen') return 'Counts toward Schengen (90 days in any 180).'
  if (zone === 'uk') return 'Counts toward the UK (up to 6 months per visit).'
  if (zone === 'ireland') return 'Counts toward Ireland (up to 90 days per visit).'
  return note ?? 'No day limit tracked for this country.'
}
