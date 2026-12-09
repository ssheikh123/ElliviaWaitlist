import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  BellRing,
  BookOpen,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  CircleCheck,
  CircleHelp,
  FileText,
  Gavel,
  LayoutGrid,
  ListChecks,
  Sparkles,
  ScanLine,
  ShieldCheck,
  Signpost,
  type LucideIcon,
} from 'lucide-react'
import { AppStoreIcon } from './Nav.tsx'
import { LogoMark } from './Logo.tsx'
import { HeroBill } from './HeroBill.tsx'
import { SignupForm } from './SignupForm.tsx'
import { SiteCounters } from './SiteCounters.tsx'
import { Reveal, Words } from './Reveal.tsx'
import { APP_STORE_URL, config, privacyHref } from '../config.ts'
import { useLang, withLang } from '../i18n/lang.tsx'

const H2 = 'text-balance text-[34px] leading-[1.08] tracking-[-0.01em] sm:text-[50px]'

/* ------------------------------------------------------------------ Hero */

export function Hero() {
  const { t } = useLang()
  const lineA = t.hero.titleA.split(' ').length
  const lineB = t.hero.titleB.join(' ').split(' ').length
  // the highlighter swipes once every word has landed
  const markerStart = 150 + 80 * (lineA + 1 + lineB) + 500
  return (
    <section aria-labelledby="hero-title" className="logo-wash relative overflow-hidden">
      <div aria-hidden="true" className="sky-grid absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 size-[520px] rounded-full bg-baby/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-mint/80 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-[1360px] grid-cols-[minmax(0,1fr)] items-start gap-14 px-5 sm:px-8 lg:px-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-2 lg:gap-20 lg:pb-28 lg:pt-20">
        <div className="lg:pt-20">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-mint px-4 py-2 text-[15px] font-bold text-ink ring-1 ring-ink/10">
              <span aria-hidden="true" className="size-2 rounded-full bg-success" />
              {t.hero.badge}
            </p>
          </div>
          {/* Words drift in one by one; the key replays it when the language changes. */}
          <h1 key={t.hero.titleA} id="hero-title" className="words-on-load mt-7 text-ink">
            <span
              className="block max-w-[13ch] text-balance text-[44px] leading-[1.04] tracking-[-0.015em] sm:text-[62px] lg:text-[72px] xl:text-[84px]"
              style={{ '--start': '150ms' } as CSSProperties}
            >
              <Words text={t.hero.titleA} />
            </span>{' '}
            <span
              className="mt-4 block text-[28px] leading-[1.2] text-ink-2 sm:text-[38px] lg:text-[42px] xl:text-[48px]"
              style={{ '--start': `${150 + 80 * (lineA + 1)}ms` } as CSSProperties}
            >
              <Words text={t.hero.titleB[0]} />{' '}
              <span className="marker" style={{ '--start': `${markerStart}ms` } as CSSProperties}>
                <Words text={t.hero.titleB[1]} start={t.hero.titleB[0].split(' ').length} />
              </span>
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-[1.7] text-copy sm:text-xl sm:leading-[1.7]">
            {t.hero.intro}
          </p>

          <JoinCta />
        </div>
        <div className="animate-drop" style={{ animationDelay: '300ms' }}>
          <HeroBill />
        </div>
      </div>
    </section>
  )
}

function JoinCta() {
  const { t } = useLang()
  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <a
          href="#get"
          className="group inline-flex h-16 items-center gap-4 rounded-full bg-mint-2 pl-7 pr-2 text-[20px] font-bold text-ink shadow-paper ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:bg-mint-3 active:scale-[0.98]"
        >
          {t.hero.cta}
          <span className="grid size-12 place-items-center rounded-full bg-ink text-white transition group-hover:translate-y-0.5">
            <ArrowDown className="size-5" aria-hidden="true" />
          </span>
        </a>
        <p className="-rotate-2 font-hand text-[26px] leading-none text-ink-2">{t.hero.hand}</p>
      </div>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[16px] text-copy">
        {t.hero.checks.map((c) => (
          <li key={c} className="flex items-center gap-2">
            <BadgeCheck className="size-[18px] text-success" aria-hidden="true" />
            {c}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------- How it works */

const stepStyle: { icon: LucideIcon; tint: string }[] = [
  { icon: ScanLine, tint: 'bg-mint' },
  { icon: ListChecks, tint: 'bg-baby' },
  { icon: Signpost, tint: 'bg-sand' },
]

export function HowItWorks() {
  const { t } = useLang()
  return (
    <section aria-labelledby="how-title" id="how-it-works" className="bg-paper px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
      <div className="mx-auto max-w-[1360px]">
        <h2 id="how-title" className={`max-w-[18ch] ${H2}`}>
          {t.how.title}
        </h2>

        <Reveal as="ol" variant="route" className="relative mt-14 grid gap-12 md:mt-16 md:grid-cols-3 md:gap-10">
          {/* the route connecting the stops */}
          <span
            aria-hidden="true"
            className="route absolute bottom-8 left-[30px] top-8 border-l-[3px] border-dotted border-sage md:bottom-auto md:left-[4%] md:right-[30%] md:top-[30px] md:border-l-0 md:border-t-[3px]"
          />
          {t.how.steps.map(({ title, body }, i) => {
            const { icon: Icon, tint } = stepStyle[i]!
            return (
              <li key={title} className="relative flex gap-6 md:block">
                <span
                  className={`stop relative grid size-16 shrink-0 place-items-center rounded-full ${tint} text-ink ring-[6px] ring-paper`}
                  style={{ '--i': i } as CSSProperties}
                >
                  <Icon className="size-7" aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-ink text-[13px] font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <div className="md:mt-8">
                  <h3 className="font-display text-[24px] leading-tight">
                    <span className="sr-only">{t.how.step(i + 1)}</span>
                    {title}
                  </h3>
                  <p className="mt-3 max-w-[32ch] text-[17px] leading-[1.7] text-copy">{body}</p>
                </div>
              </li>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- Why Ellivia */

const ownIcons: LucideIcon[] = [FileText, BookOpen, CircleHelp]
const withIcons: LucideIcon[] = [ScanLine, ListChecks, CircleCheck]

export function WhyEllivia() {
  const { t } = useLang()
  return (
    <section aria-labelledby="why-title" id="why" className="px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <h2 id="why-title" className={`max-w-[20ch] ${H2}`}>
            {t.why.title}
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-[1.7] text-copy">{t.why.body}</p>
          <p className="mt-6 hidden max-w-md text-[14px] leading-relaxed text-muted lg:block">{t.why.note}</p>
        </div>

        <div>
          <div className="space-y-6">
            <Flow title={t.why.ownTitle} labels={t.why.own} icons={ownIcons} tone="plain" />
            <Reveal variant="wipe">
              <Flow title={t.why.withTitle} labels={t.why.with} icons={withIcons} tone="mint" />
            </Reveal>
          </div>
          <p className="mt-7 text-[14px] leading-relaxed text-muted lg:hidden">{t.why.note}</p>
        </div>
      </div>
    </section>
  )
}

function Flow({
  title,
  labels,
  icons,
  tone,
}: {
  title: string
  labels: string[]
  icons: LucideIcon[]
  tone: 'plain' | 'mint'
}) {
  const mint = tone === 'mint'
  return (
    <div className={`rounded-[30px] px-4 py-8 sm:px-10 sm:py-9 ${mint ? 'bg-mint' : 'bg-paper ring-1 ring-line'}`}>
      <h3 className="font-display text-[21px] sm:text-[24px]">{title}</h3>
      <ol className="mt-7 flex items-start gap-1 sm:gap-5">
        {labels.map((label, i) => {
          const Icon = icons[i]!
          const last = i === labels.length - 1
          return (
            <li key={label} className="flex flex-1 items-start justify-center gap-1 sm:gap-5">
              <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                <span
                  className={`grid size-14 place-items-center rounded-2xl sm:size-[68px] ${
                    mint ? (last ? 'bg-ink text-white' : 'bg-paper text-ink') : last ? 'bg-azure-2 text-muted' : 'bg-azure text-ink'
                  }`}
                >
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <span className={`mt-4 text-[14px] font-semibold leading-snug sm:text-[16px] ${mint ? 'text-ink' : 'text-copy'}`}>
                  {label}
                </span>
              </div>
              {!last && (
                <ArrowRight
                  aria-hidden="true"
                  className={`mt-4 size-5 shrink-0 sm:mt-6 sm:size-6 ${mint ? 'text-ink' : 'text-muted/60'}`}
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* -------------------------------------------------------- Trust & privacy */

const promiseIcons: LucideIcon[] = [BellRing, ShieldCheck, Building2, Gavel]

export function TrustPrivacy() {
  const { t, lang } = useLang()
  return (
    <section aria-labelledby="trust-title" id="privacy" className="bg-sand/70 px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1360px] items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 id="trust-title" className={`max-w-[16ch] ${H2}`}>
            {t.trust.title}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-[1.7] text-copy">{t.trust.sub}</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {t.trust.promises.map((label, i) => {
              const Icon = promiseIcons[i]!
              return (
                <li key={label} className="flex items-center gap-3 rounded-2xl bg-paper/85 px-5 py-4 ring-1 ring-line">
                  <Icon className="size-5 shrink-0 text-ink-2" aria-hidden="true" />
                  <span className="text-[15px] font-semibold leading-snug">{label}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-8 text-[16px]">
            <a href={withLang(privacyHref, lang)} className="font-semibold text-link underline underline-offset-4 hover:text-ink">
              {t.trust.readPolicy}
            </a>
          </p>
        </div>

        {/* The receipt */}
        <Reveal variant="print" className="mx-auto w-full max-w-lg">
          <div className="rotate-1 drop-shadow-[0_24px_30px_rgb(23_63_42/0.18)]">
            <div className="receipt-paper receipt-edge bg-paper px-6 pb-12 pt-8 sm:px-9">
              <p className="text-center text-[16px] font-bold">{t.trust.receiptTitle}</p>
              <p className="mt-0.5 text-center text-[13px] text-muted">{t.trust.receiptSub}</p>
              <dl className="mt-7 space-y-4 border-y-2 border-dashed border-line py-6 text-[15px]">
                {t.trust.receipt.map((r) => (
                  <div key={r.item} className="flex items-center gap-3">
                    <dt className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Check className="size-4 shrink-0 text-success" strokeWidth={3} aria-hidden="true" />
                      <span className="truncate">{r.item}</span>
                    </dt>
                    <dd className="font-bold text-success">{r.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex items-baseline justify-between text-[22px] font-extrabold">
                <span>{t.trust.total}</span>
                <span className="rounded-md bg-mint px-2">{t.trust.free}</span>
              </div>
              <p className="mt-7 text-center font-hand text-[25px] text-ink-2">{t.trust.thanks}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- FAQ */

export function Faq() {
  const { t, lang } = useLang()
  const items: { q: string; a: ReactNode }[] = [
    ...t.faq.items,
    {
      q: t.faq.dataQ,
      a: (
        <>
          {t.faq.dataBefore}
          <a href={withLang(privacyHref, lang)} className="font-semibold text-link underline underline-offset-2">
            {t.faq.dataLink}
          </a>
          {t.faq.dataAfter}
        </>
      ),
    },
  ]
  return (
    <section id="faq" aria-labelledby="faq-title" className="px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1360px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="faq-title" className={`max-w-[12ch] ${H2}`}>
            {t.faq.title}
          </h2>
          <p className="mt-5 text-[17px] leading-[1.7] text-copy">
            {t.faq.more}{' '}
            <a href={`mailto:${config.contactEmail}`} className="font-semibold text-link underline underline-offset-4 hover:text-ink">
              {config.contactEmail}
            </a>
          </p>
        </div>
        <div className="divide-y-2 divide-dashed divide-line border-y-2 border-dashed border-line">
          {items.map((f) => (
            <FaqItem key={f.q} q={f.q}>
              {f.a}
            </FaqItem>
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqItem({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group py-2" name="faq">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-5 text-left text-[19px] font-bold [&::-webkit-details-marker]:hidden">
        <span>{q}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint transition group-open:rotate-180">
          <ChevronDown className="size-5" aria-hidden="true" />
        </span>
      </summary>
      <div className="pb-6 pr-12 text-[17px] leading-[1.7] text-copy">{children}</div>
    </details>
  )
}

/* ------------------------------------------------------------- Final CTA */

type GetMode = 'download' | 'waitlist'

export function FinalCta() {
  const { t } = useLang()
  const appStoreLabel = `${t.final.download}: Ellivia`
  // The Version 2 waitlist is shown first; #download (from a link) opens the Version 1 download instead.
  const [mode, setMode] = useState<GetMode>(() =>
    typeof window !== 'undefined' && window.location.hash === '#download' ? 'download' : 'waitlist',
  )
  // The form (and its security check) only loads once someone opens the waitlist, then stays filled in.
  const [formOpened, setFormOpened] = useState(mode === 'waitlist')
  const tabs = useRef<Record<GetMode, HTMLButtonElement | null>>({ download: null, waitlist: null })
  const ids = { download: 'get-tab-download', waitlist: 'get-tab-waitlist' } as const

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#waitlist') {
        setMode('waitlist')
        setFormOpened(true)
      } else if (window.location.hash === '#download') {
        setMode('download')
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const choose = (next: GetMode, focus = false) => {
    setMode(next)
    if (next === 'waitlist') setFormOpened(true)
    if (focus) tabs.current[next]?.focus()
  }

  const order: GetMode[] = ['waitlist', 'download']
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = order.indexOf(mode)
    let next: GetMode | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') next = order[(i + 1) % 2]!
    else if (e.key === 'Home') next = 'waitlist'
    else if (e.key === 'End') next = 'download'
    if (next) {
      e.preventDefault()
      choose(next, true)
    }
  }

  const waitlist = mode === 'waitlist'

  return (
    <section id="get" aria-labelledby="final-title" className="px-5 sm:px-8 lg:px-12 pb-20 sm:pb-28">
      <span id="waitlist" aria-hidden="true" className="relative -top-24 block" />
      <span id="download" aria-hidden="true" className="relative -top-24 block" />
      <Reveal variant="stamp" className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[40px] bg-mint px-5 py-16 sm:px-12 sm:py-20 lg:px-16">
        <div aria-hidden="true" className="sky-grid absolute inset-0 opacity-70" />
        {/* postmark */}
        <div
          aria-hidden="true"
          className="postmark absolute right-6 top-6 hidden size-28 rotate-12 lg:bottom-14 lg:left-16 lg:right-auto lg:top-auto lg:size-32 place-items-center rounded-full border-[3px] border-dashed border-ink/35 text-center lg:grid"
        >
          <span className="text-[13px] font-bold leading-tight text-ink/70">
            {t.final.postmark[0]}
            <br />
            {t.final.postmark[1]}
          </span>
        </div>
        <SiteCounters />
        <div className="relative mx-auto grid max-w-xl items-start gap-10 text-center lg:max-w-none lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:text-left">
          <div className="lg:pb-36 lg:pt-10">
            {waitlist && (
              <p key="kicker" className="swap-in mb-4 inline-flex items-center gap-2 rounded-full bg-paper/80 px-3.5 py-1.5 text-[14px] font-bold text-brand ring-1 ring-ink/10">
                <Sparkles className="size-4" aria-hidden="true" />
                {t.final.waitlistKicker}
              </p>
            )}
            <h2 key={`t-${mode}`} id="final-title" className={`swap-in mx-auto max-w-[14ch] lg:mx-0 ${H2}`}>
              {waitlist ? t.final.waitlistTitle : t.final.title}
            </h2>
            <p key={`b-${mode}`} className="swap-in mx-auto mt-6 max-w-md text-lg leading-[1.7] text-ink lg:mx-0">
              {waitlist ? t.final.waitlistBody : t.final.body}
            </p>
            {waitlist && (
              <ul key="v2" className="mx-auto mt-7 grid max-w-md gap-3 text-left lg:mx-0">
                {t.final.v2Features.map((f, i) => {
                  const Icon = [LayoutGrid, CalendarClock, CircleCheck][i] ?? CircleCheck
                  return (
                    <li
                      key={f.title}
                      className="swap-in flex items-start gap-3.5 rounded-2xl bg-paper/75 p-4 ring-1 ring-ink/10"
                      style={{ animationDelay: `${120 + i * 110}ms` }}
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mint-2 text-ink" aria-hidden="true">
                        <Icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-[17px] font-bold text-ink">{f.title}</span>
                        <span className="mt-0.5 block text-[15px] leading-snug text-copy">{f.body}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="mx-auto w-full max-w-xl">
            {/* Switch between the two ways to get Ellivia. A pill slides under the chosen side. */}
            <div
              role="tablist"
              aria-label={t.final.switchLabel}
              className="relative mx-auto grid w-full grid-cols-2 rounded-full bg-paper/80 p-1.5 shadow-soft ring-1 ring-ink/10 lg:mx-0"
            >
              <span
                aria-hidden="true"
                className={`switch-pill absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] rounded-full bg-ink shadow-soft ${
                  waitlist ? 'translate-x-0' : 'translate-x-full'
                }`}
              />
              {order.map((m) => {
                const selected = mode === m
                return (
                  <button
                    key={m}
                    ref={(el) => {
                      tabs.current[m] = el
                    }}
                    id={ids[m]}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`get-panel-${m}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => choose(m)}
                    onKeyDown={onTabKey}
                    className={`relative z-10 flex h-12 items-center justify-center gap-2 rounded-full px-3 text-[16px] font-bold transition-colors duration-300 sm:text-[17px] ${
                      selected ? 'text-white' : 'text-ink hover:text-brand'
                    }`}
                  >
                    {m === 'download' ? (
                      <AppStoreIcon className="size-5 shrink-0" />
                    ) : (
                      <Sparkles className="size-5 shrink-0" aria-hidden="true" />
                    )}
                    {m === 'download' ? t.final.modeDownload : t.final.modeWaitlist}
                  </button>
                )
              })}
            </div>

            <div
              id="get-panel-waitlist"
              role="tabpanel"
              aria-labelledby={ids.waitlist}
              hidden={!waitlist}
              className="swap-panel mt-5 rounded-[32px] bg-paper p-6 text-left shadow-paper sm:p-8"
            >
              {formOpened && <SignupForm />}
            </div>

            {/* A small App Store–style card for Version 1, with the download button. */}
            <div
              id="get-panel-download"
              role="tabpanel"
              aria-labelledby={ids.download}
              hidden={waitlist}
              className="swap-panel mt-5 rounded-[32px] bg-paper p-7 text-left shadow-paper sm:p-9"
            >
              <div className="flex items-center gap-5">
                <LogoMark className="size-24 shadow-soft" />
                <div className="min-w-0">
                  <p className="font-display text-[34px] leading-none text-brand">Ellivia</p>
                  <p className="mt-2 text-[15px] font-semibold text-copy">{t.footer.tagline}</p>
                </div>
              </div>
              <a
                href={APP_STORE_URL}
                rel="noopener noreferrer"
                aria-label={appStoreLabel}
                className="mt-7 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-ink px-6 text-[19px] font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-ink-2 active:scale-[0.98]"
              >
                <AppStoreIcon className="size-7" />
                {t.final.download}
              </a>
            </div>

          </div>
        </div>
      </Reveal>
    </section>
  )
}
