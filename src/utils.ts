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
