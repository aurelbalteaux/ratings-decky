import { fetchNoCors } from '@decky/api'
import { RatingResult } from './types'
import { nameCandidates, searchQuery, pickMatch } from '../utils'
import { getCached, setCache } from '../cache'
import { fetchSteamGameInfo } from './steamApi'

const OC_TOKEN = 'Bearer R2tBRkdvUU9WSHpoUXpaSXVYa2g5cGU5NEFsWUgyeXQ='

async function ocFetch(url: string): Promise<any> {
  const resp = await fetchNoCors(url, { method: 'GET', headers: { Authorization: OC_TOKEN } })
  return resp.json()
}

export async function fetchOpencriticRating(appId: string): Promise<RatingResult> {
  const fallback: RatingResult = { score: null, label: '-', url: 'https://opencritic.com/', error: null }

  const cached = await getCached(appId, 'opencritic')
  if (cached) return cached

  try {
    // Step 1: resolve game name and release year from Steam
    const info = await fetchSteamGameInfo(appId)
    if (!info) return { ...fallback, error: 'Could not resolve game name from Steam' }

    // Step 2: search OpenCritic by name and keep the best exact match, preferring the
    // entry for Steam's release year. Try the full Steam name first, then without an
    // edition suffix ("- GOTY Edition").
    type SearchResult = { id: number; name: string; dist: number; relation: string }
    let best: SearchResult | null = null
    for (const candidate of nameCandidates(info.name)) {
      const searchResults: SearchResult[] =
        await ocFetch(`https://api.opencritic.com/api/meta/search?criteria=${encodeURIComponent(searchQuery(candidate))}`)
      // Closest results first, so ties between exact matches go to the lowest dist
      const games = (searchResults ?? [])
        .filter((r) => r.relation === 'game')
        .sort((a, b) => a.dist - b.dist)
      best = pickMatch(games, candidate, info.year, (r) => r.name)
      if (best) break
    }
    if (!best) return { ...fallback, error: 'Not found on OpenCritic' }

    // Step 3: fetch full game details
    const game = await ocFetch(`https://api.opencritic.com/api/game/${best.id}`)
    const rawScore = game?.topCriticScore
    const score: number | null = (rawScore !== null && rawScore !== undefined && rawScore >= 0) ? Math.round(rawScore) : null
    const slug: string = game?.url ?? ''
    const url = slug.startsWith('http') ? slug : `https://opencritic.com/game/${best.id}/${slug}`
    const result: RatingResult = { score, label: score !== null ? `${score}` : '-', url, error: null }
    await setCache(appId, 'opencritic', result)
    return result
  } catch (e: any) {
    return { ...fallback, error: String(e) }
  }
}
