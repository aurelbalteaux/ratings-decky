// Normalizes a game name for comparison: strips accents, trademark symbols and
// apostrophes, turns any other punctuation into a word break, and lowercases.
// "NieR:Automata™" and "Nier: Automata" both become "nier automata".
export function sanitizeName(name: string): string {
  return name
    .replace(/[™®©'’`]/g, '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

// Edition/re-release suffixes that Steam often appends but review sites list
// under the base game, e.g. "Sekiro™: Shadows Die Twice - GOTY Edition".
const EDITION_SUFFIX =
  /\s*[-–—:]?\s*(?:the\s+)?(?:game\s+of\s+the\s+year(?:\s+edition)?|goty(?:\s+edition)?|[\w'’]+\s+edition|director['’]?s\s+cut|remastered)\s*$/i

// Returns the name without a trailing edition suffix, or null if there is none.
export function stripEdition(name: string): string | null {
  const stripped = name.replace(EDITION_SUFFIX, '').trim()
  return stripped && stripped !== name.trim() ? stripped : null
}

// Cleans a name for use as a search query: symbols like ™ or a trailing "?"
// make some search APIs return nothing.
export function searchQuery(name: string): string {
  return name.replace(/[™®©]/g, '').replace(/[?!#%/\\]/g, ' ').replace(/\s+/g, ' ').trim()
}

// Names to try, in order: the full Steam name, then without its edition suffix.
export function nameCandidates(name: string): string[] {
  const base = stripEdition(name)
  return base && sanitizeName(base) !== sanitizeName(name) ? [name, base] : [name]
}

// Picks the search result for `name`, preferring the same release as on Steam.
// Remakes often share the original's title, and review sites tell them apart
// by year: Steam's 2023 "Resident Evil 4" is OpenCritic's "Resident Evil 4 (2023)",
// not its older "Resident Evil 4". Order of preference:
//   1. a result named "<name> (<year>)"
//   2. an exact-name result whose own release year (if known) is <year>
//   3. the first exact-name result
export function pickMatch<T>(
  results: T[],
  name: string,
  year: number | null,
  getName: (r: T) => string,
  getYear?: (r: T) => number | null | undefined,
): T | null {
  const target = sanitizeName(name)
  if (year !== null) {
    const withYear = sanitizeName(`${name} (${year})`)
    const named = results.find((r) => sanitizeName(getName(r)) === withYear)
    if (named) return named
  }
  const exact = results.filter((r) => sanitizeName(getName(r)) === target)
  if (year !== null && getYear) {
    const sameYear = exact.find((r) => getYear(r) === year)
    if (sameYear) return sameYear
  }
  return exact[0] ?? null
}
