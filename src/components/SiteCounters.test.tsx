import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../i18n/lang.tsx'
import { SiteCounters } from './SiteCounters.tsx'
import { WAITLIST_JOINED_EVENT } from '../lib/siteCounts.ts'

const fetchMock = vi.fn<typeof fetch>()
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

function renderCounters(lang: 'en' | 'es' = 'en') {
  return render(
    <LangProvider page="home" initial={lang}>
      <SiteCounters />
    </LangProvider>,
  )
}

describe('SiteCounters', () => {
  it('shows the waitlist and download totals from the public counts function only', async () => {
    fetchMock.mockResolvedValue(json({ waitlist: 111, downloads: 14 }))
    renderCounters()
    expect(await screen.findByText('111 people on the Version 2 waitlist')).toBeInTheDocument()
    expect(screen.getByText('14 first-time downloads of Version 1')).toBeInTheDocument()

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://example.supabase.co/rest/v1/rpc/site_counts')
    expect((init!.headers as Record<string, string>).apikey).toBe('sb_publishable_test')
    expect(init!.credentials).toBe('omit')
    expect(init!.method ?? 'GET').toBe('GET')
    expect(init!.body).toBeUndefined()
  })

  it('refreshes the waitlist number after someone joins on this page', async () => {
    fetchMock.mockResolvedValueOnce(json({ waitlist: 111, downloads: 14 }))
    fetchMock.mockResolvedValueOnce(json({ waitlist: 112, downloads: 14 }))
    renderCounters()
    await screen.findByText('111 people on the Version 2 waitlist')
    act(() => {
      window.dispatchEvent(new Event(WAITLIST_JOINED_EVENT))
    })
    expect(await screen.findByText('112 people on the Version 2 waitlist')).toBeInTheDocument()
  })

  it.each([
    ['a server error', () => json({ message: 'nope' }, 500)],
    ['a malformed answer', () => json({ waitlist: '111', downloads: -1 })],
  ])('shows nothing (never a made-up number) on %s', async (_, response) => {
    fetchMock.mockResolvedValue(response())
    const { container } = renderCounters()
    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('shows nothing when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'))
    const { container } = renderCounters()
    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('is translated into Spanish', async () => {
    fetchMock.mockResolvedValue(json({ waitlist: 1250, downloads: 14 }))
    renderCounters('es')
    expect(await screen.findByText(/^1[,.\s]?250 personas en la lista de espera de la versión 2$/)).toBeInTheDocument()
    expect(screen.getByText('14 descargas por primera vez de la versión 1')).toBeInTheDocument()
  })
})
