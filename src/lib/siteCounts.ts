import { config } from '../config.ts'

/** Two public numbers from public.site_counts(): waitlist signups (live) and Version 1 downloads (set by hand). */
export interface SiteCounts {
  waitlist: number
  downloads: number
}

/** Fired by the signup form after a successful signup, so the counter can refresh. */
export const WAITLIST_JOINED_EVENT = 'ellivia:waitlist-joined'

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0

/** Returns null when the counts can't be loaded; the site then simply hides the counters. */
export async function fetchSiteCounts(signal?: AbortSignal): Promise<SiteCounts | null> {
  if (!config.supabaseUrl || !config.publishableKey) return null
  try {
    const res = await fetch(`${config.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/site_counts`, {
      headers: { apikey: config.publishableKey },
      credentials: 'omit',
      cache: 'no-store',
      signal,
    })
    if (!res.ok) return null
    const data: unknown = await res.json()
    if (!data || typeof data !== 'object') return null
    const { waitlist, downloads } = data as Record<string, unknown>
    return isCount(waitlist) && isCount(downloads) ? { waitlist, downloads } : null
  } catch {
    return null
  }
}
