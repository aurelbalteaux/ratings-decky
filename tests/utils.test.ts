import { describe, it, expect } from 'vitest'
import { sanitizeName, stripEdition, searchQuery, nameCandidates } from '../src/utils'

describe('sanitizeName', () => {
  it('lowercases the input', () => {
    expect(sanitizeName('Hello World')).toBe('hello world')
  })

  it('removes symbols and punctuation', () => {
    expect(sanitizeName('Elden Ring: Shadow of the Erdtree')).toBe('elden ring shadow of the erdtree')
  })

  it('collapses multiple spaces into one', () => {
    expect(sanitizeName('God  of   War')).toBe('god of war')
  })

  it('trims leading and trailing whitespace', () => {
    expect(sanitizeName('  Hades  ')).toBe('hades')
  })

  it('handles names with numbers', () => {
    expect(sanitizeName('Halo 3: ODST')).toBe('halo 3 odst')
  })

  it('handles empty string', () => {
    expect(sanitizeName('')).toBe('')
  })

  it('handles string with only symbols', () => {
    expect(sanitizeName('!@#$%')).toBe('')
  })

  it('preserves alphanumeric characters', () => {
    expect(sanitizeName('GTA5')).toBe('gta5')
  })
})

describe('sanitizeName (real-world Steam names)', () => {
  it('treats punctuation without spaces as a word break', () => {
    expect(sanitizeName('NieR:Automata™')).toBe(sanitizeName('Nier: Automata'))
  })

  it('ignores trademark symbols', () => {
    expect(sanitizeName('DARK SOULS™ III')).toBe(sanitizeName('Dark Souls III'))
  })

  it('treats straight and curly apostrophes alike', () => {
    expect(sanitizeName('Marvel’s Spider-Man')).toBe(sanitizeName("Marvel's Spider-Man"))
  })

  it('strips accents instead of dropping the letter', () => {
    expect(sanitizeName('Pokémon')).toBe('pokemon')
  })
})

describe('stripEdition', () => {
  it('strips a GOTY edition suffix', () => {
    expect(stripEdition('Sekiro™: Shadows Die Twice - GOTY Edition')).toBe('Sekiro™: Shadows Die Twice')
  })

  it("strips a director's cut suffix", () => {
    expect(stripEdition("Ghost of Tsushima DIRECTOR'S CUT")).toBe('Ghost of Tsushima')
  })

  it('strips a Game of the Year Edition suffix', () => {
    expect(stripEdition('Batman: Arkham City - Game of the Year Edition')).toBe('Batman: Arkham City')
  })

  it('returns null when there is no edition suffix', () => {
    expect(stripEdition('Hollow Knight')).toBeNull()
  })
})

describe('searchQuery', () => {
  it('removes characters that break search APIs', () => {
    expect(searchQuery("Who's Lila?")).toBe("Who's Lila")
    expect(searchQuery('NieR:Automata™')).toBe('NieR:Automata')
  })
})

describe('nameCandidates', () => {
  it('returns the full name then the base name', () => {
    expect(nameCandidates('Sekiro: Shadows Die Twice - GOTY Edition')).toEqual([
      'Sekiro: Shadows Die Twice - GOTY Edition',
      'Sekiro: Shadows Die Twice',
    ])
  })

  it('returns only the name when there is no suffix', () => {
    expect(nameCandidates('Celeste')).toEqual(['Celeste'])
  })
})
