import { useEffect, useRef, useState } from 'react'
import { fetchSiteCounts, WAITLIST_JOINED_EVENT, type SiteCounts } from '../lib/siteCounts.ts'
import { useLang } from '../i18n/lang.tsx'

type State = { status: 'loading' } | { status: 'ready'; counts: SiteCounts } | { status: 'failed' }

/**
 * "111 people on the Version 2 waitlist · 14 first-time downloads".
 * The waitlist number is live (refreshed after each signup on this page); downloads are typed in by hand.
 * Nothing is shown if the numbers can't be loaded.
 */
export function SiteCounters() {
  const { t, lang } = useLang()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const ctrl = new AbortController()
    const load = () =>
      fetchSiteCounts(ctrl.signal).then((counts) => {
        if (ctrl.signal.aborted) return
        setState((prev) => (counts ? { status: 'ready', counts } : prev.status === 'ready' ? prev : { status: 'failed' }))
      })
    load()
    window.addEventListener(WAITLIST_JOINED_EVENT, load)
    return () => {
      ctrl.abort()
      window.removeEventListener(WAITLIST_JOINED_EVENT, load)
    }
  }, [])

  if (state.status === 'failed') return null
  const counts = state.status === 'ready' ? state.counts : null
  const fmt = (n: number) => n.toLocaleString(lang === 'es' ? 'es-US' : 'en-US')

  return (
    <div
      className={`relative mx-auto mb-10 grid max-w-xl grid-cols-2 gap-3 transition-opacity duration-500 sm:mb-12 lg:mx-0 lg:max-w-2xl ${
        counts ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={counts ? undefined : true}
      data-counters
    >
      <Stat
        value={counts?.waitlist ?? 0}
        ready={Boolean(counts)}
        format={fmt}
        label={t.counts.waitlist}
        live={t.counts.live}
      />
      <Stat value={counts?.downloads ?? 0} ready={Boolean(counts)} format={fmt} label={t.counts.downloads} />
    </div>
  )
}

function Stat({
  value,
  ready,
  format,
  label,
  live,
}: {
  value: number
  ready: boolean
  format: (n: number) => string
  label: string
  live?: string
}) {
  const shown = useCountUp(value, ready)
  return (
    <div className="rounded-3xl bg-paper/85 px-4 py-4 text-left shadow-soft ring-1 ring-ink/10 sm:px-6 sm:py-5">
      <p className="sr-only">
        {format(value)} {label}
      </p>
      <div aria-hidden="true">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="font-display text-[38px] leading-none tabular-nums text-brand sm:text-[48px]">{format(shown)}</span>
          {live && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-mint px-2 py-0.5 text-[12px] font-bold uppercase tracking-wide text-ink">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              {live}
            </span>
          )}
        </div>
        <p className="mt-2 text-[15px] font-semibold leading-snug text-copy sm:text-[16px]">{label}</p>
      </div>
    </div>
  )
}

/** Counts up to `target` once the number is on screen (and again when it changes). Instant under reduced motion. */
function useCountUp(target: number, ready: boolean) {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Watch the whole counter strip; count when it scrolls into view.
    const el = document.querySelector('[data-counters]')
    if (!el || typeof IntersectionObserver === 'undefined') return setVisible(true)
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true)
        io.disconnect()
      }
    }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!ready || !visible) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const start = from.current
    if (reduce || start === target) {
      from.current = target
      setShown(target)
      return
    }
    const duration = 1400
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setShown(Math.round(start + (target - start) * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = target
    }
    raf = requestAnimationFrame(tick)
    // Background tabs can pause animation frames: make sure the real number always shows.
    const settle = window.setTimeout(() => {
      cancelAnimationFrame(raf)
      from.current = target
      setShown(target)
    }, duration + 300)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(settle)
    }
  }, [target, ready, visible])

  return shown
}
