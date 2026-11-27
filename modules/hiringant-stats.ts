// Reads HiringAnt's live public counts once per build and bakes them into
// data/stats.ts, so the pages, /llms.txt and the chat and voice prompts all
// carry the numbers HiringAnt reports at deploy time. The endpoints need no auth.
// A count that cannot be read keeps its fallback; the build never fails over it.
import { defineNuxtModule, useLogger } from 'nuxt/kit'
import { FALLBACK_COUNTS, type HiringantCounts } from '../data/stats'

const API = 'https://api.hiringant.ai/api/v1/public'
const logger = useLogger('hiringant-stats')

async function getJson(path: string): Promise<Record<string, unknown>> {
  try {
    const res = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    logger.warn(`${API}${path} failed (${(err as Error).message})`)
    return {}
  }
}

export default defineNuxtModule({
  meta: { name: 'hiringant-stats' },
  async setup(_, nuxt) {
    const [platform, discover] = await Promise.all([getJson('/platform/stats'), getJson('/discover/stats')])
    const live: Record<keyof HiringantCounts, unknown> = {
      jobSeekers: platform.job_seekers,
      employers: platform.employers,
      applications: platform.applications,
      aiInterviews: platform.ai_interviews,
      listingsRead: discover.roles_read,
      jobMatches: discover.matches_found
    }

    const counts: HiringantCounts = { ...FALLBACK_COUNTS }
    const fellBack: string[] = []
    for (const key of Object.keys(counts) as (keyof HiringantCounts)[]) {
      const value = live[key]
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) counts[key] = value
      else fellBack.push(key)
    }
    logger.info(`HiringAnt counts ${JSON.stringify(counts)}${fellBack.length ? `; fallback used for ${fellBack.join(', ')}` : ''}`)

    const baked = JSON.stringify(counts)
    nuxt.options.vite.define = { ...nuxt.options.vite.define, __HIRINGANT_COUNTS__: baked }
    nuxt.options.nitro.replace = { ...nuxt.options.nitro.replace, __HIRINGANT_COUNTS__: baked }
  }
})
