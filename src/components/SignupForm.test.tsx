import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TurnstileWidgetProps } from './TurnstileWidget.tsx'

// Replace the real Cloudflare widget with a controllable fake.
const turnstile = vi.hoisted(() => ({
  props: null as TurnstileWidgetProps | null,
  resets: 0,
}))
vi.mock('./TurnstileWidget.tsx', async () => {
  const { useEffect } = await import('react')
  return {
    TurnstileWidget: (props: TurnstileWidgetProps) => {
      turnstile.props = props
      useEffect(() => {
        if (props.resetKey > 0) turnstile.resets++
      }, [props.resetKey])
      return <div data-testid="turnstile" />
    },
  }
})

import { SignupForm } from './SignupForm.tsx'
import { __resetReferralForTests, captureReferral } from '../lib/referral.ts'

const fetchMock = vi.fn<typeof fetch>()

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function solveCaptcha(token = 'token-1') {
  act(() => turnstile.props!.onToken(token))
}

async function fillNames(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), "  Jane   O'Brien ")
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await fillNames(user)
  await user.type(screen.getByLabelText('Email'), 'Jane@Example.com')
  await user.click(screen.getByRole('radio', { name: 'University class' }))
  await user.click(screen.getByRole('checkbox'))
}

beforeEach(() => {
  turnstile.props = null
  turnstile.resets = 0
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  __resetReferralForTests()
})
afterEach(() => vi.unstubAllGlobals())

describe('SignupForm', () => {
  it('renders name and email fields, consent checkbox, Turnstile and CTA', () => {
    render(<SignupForm />)
    expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name')
    expect(screen.getByLabelText('Name')).toBeRequired()
    expect(screen.queryByLabelText('First name')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Last name')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByRole('checkbox', { name: /email me updates about ellivia/i })).not.toBeChecked()
    const heard = screen.getByRole('group', { name: 'Where did you hear about Ellivia?' })
    expect(within(heard).getAllByRole('radio').map((r) => r.closest('label')!.textContent)).toEqual([
      'Friends or family',
      'University class',
      'Facebook group',
      'LinkedIn',
    ])
    expect(within(heard).getAllByRole('radio').every((r) => !(r as HTMLInputElement).checked)).toBe(true)
    expect(screen.getByTestId('turnstile')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /join the free waitlist/i })).toBeEnabled()
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy/')
  })

  it('shows an accessible error for an invalid email and does not submit', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillNames(user)
    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /join/i }))

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveFocus()
    expect(screen.getAllByRole('alert').some((a) => /valid email address/i.test(a.textContent ?? ''))).toBe(true)
    expect(input.getAttribute('aria-describedby')).toContain(screen.getByText(/valid email address/i).closest('p')!.id)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('requires a name before submitting', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await user.type(screen.getByLabelText('Email'), 'jane@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /join/i }))

    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects names with digits or symbols', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await user.type(screen.getByLabelText('Name'), 'R2D2 <b>')
    await user.type(screen.getByLabelText('Email'), 'jane@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(screen.getByText(/enter your name using letters only/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('asks where the visitor heard about Ellivia before submitting', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillNames(user)
    await user.type(screen.getByLabelText('Email'), 'jane@example.com')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /join/i }))

    const group = screen.getByRole('group', { name: 'Where did you hear about Ellivia?' })
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('radio', { name: 'Friends or family' })).toHaveFocus()
    expect(screen.getByText('Please choose where you heard about Ellivia.')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(screen.getByRole('radio', { name: 'LinkedIn' }))
    expect(screen.queryByText('Please choose where you heard about Ellivia.')).not.toBeInTheDocument()
    expect(group).toHaveAttribute('aria-invalid', 'false')
  })

  it('requires consent before submitting', async () => {
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillNames(user)
    await user.type(screen.getByLabelText('Email'), 'jane@example.com')
    await user.click(screen.getByRole('radio', { name: 'Facebook group' }))
    await user.click(screen.getByRole('button', { name: /join/i }))

    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('checkbox')).toHaveFocus()
    expect(screen.getByText(/check the box/i)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('waits for Turnstile, then submits automatically once the token arrives', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))
    const user = userEvent.setup()
    render(<SignupForm />)
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText(/finishing the security check/i)).toBeInTheDocument()

    solveCaptcha('late-token')
    await screen.findByRole('heading', { name: /you’re on the list, jane/i })
    expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string).turnstileToken).toBe('late-token')
  })

  it('shows a loading state, blocks double submission, then shows success', async () => {
    let resolve!: (r: Response) => void
    fetchMock.mockImplementation(() => new Promise<Response>((r) => (resolve = r)))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)

    const button = screen.getByRole('button', { name: /join/i })
    await user.click(button)
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent(/joining/i)
    expect(screen.getByRole('form')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByLabelText('Email')).toBeDisabled()

    // Hammering the button / pressing Enter again must not send a second request.
    await user.click(button)
    screen.getByRole('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(fetchMock).toHaveBeenCalledTimes(1)

    resolve(jsonResponse({ ok: true }))
    const heading = await screen.findByRole('heading', { name: /you’re on the list, jane/i })
    expect(heading).toHaveFocus()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
    // Must not claim that an email was sent, nor invent a waitlist position.
    const success = heading.closest('section')!
    expect(success).not.toHaveTextContent(/sent you|check your inbox|confirmation email|#\d|position/i)
    expect(within(success).getByRole('button', { name: /share ellivia|copy link/i })).toBeInTheDocument()
  })

  it('sends the normalized email, answer, consent and token, and no referral', async () => {
    captureReferral('?ref=legal-council') // the site no longer records ?ref=, so nothing is sent
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha('tok-xyz')
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    await screen.findByRole('heading', { name: /you’re on the list, jane/i })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://example.supabase.co/functions/v1/join-waitlist')
    expect(init!.method).toBe('POST')
    expect((init!.headers as Record<string, string>).apikey).toBe('sb_publishable_test')
    expect((init!.headers as Record<string, string>).Authorization).toBeUndefined()
    expect(JSON.parse(init!.body as string)).toEqual({
      name: "Jane O'Brien",
      email: 'jane@example.com',
      heardFrom: 'university_class',
      consent: true,
      turnstileToken: 'tok-xyz',
      referralSource: null,
    })
  })

  it('shows the same privacy-preserving success for an address already on the list', async () => {
    // The server deliberately returns an identical { ok: true } for duplicates.
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(await screen.findByText(/if this address was already on the waitlist, nothing changes/i)).toBeInTheDocument()
  })

  it('shows a friendly error on API failure and lets the visitor retry with a fresh token', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: 'server_error' }, 500))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha('first')
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))

    expect(await screen.findByText(/couldn’t save your signup/i)).toBeInTheDocument()
    expect(turnstile.resets).toBe(1) // used token discarded
    expect(screen.getByRole('button', { name: /join/i })).toBeEnabled()
    expect(screen.getByLabelText('Email')).toHaveValue('Jane@Example.com') // input preserved

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }))
    solveCaptcha('second')
    await user.click(screen.getByRole('button', { name: /join/i }))
    await screen.findByRole('heading', { name: /you’re on the list, jane/i })
    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string).turnstileToken).toBe('second')
  })

  it('handles network failures', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(await screen.findByText(/couldn’t reach our server/i)).toBeInTheDocument()
  })

  it('handles non-JSON gateway errors and rate limiting', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<html>Bad gateway</html>', { status: 502 }))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(await screen.findByText(/couldn’t save your signup/i)).toBeInTheDocument()

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: 'rate_limited' }, 429))
    solveCaptcha('again')
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(await screen.findByText(/too many attempts/i)).toBeInTheDocument()
  })

  it('asks the visitor to redo an expired security check', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: 'captcha_expired' }, 400))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(await screen.findByText(/security check expired/i)).toBeInTheDocument()
    expect(turnstile.resets).toBe(1)
  })

  it('drops an expired client-side token so it is never submitted', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha('will-expire')
    act(() => turnstile.props!.onExpire())
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    expect(fetchMock).not.toHaveBeenCalled()
    solveCaptcha('fresh')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string).turnstileToken).toBe('fresh')
  })

  it('surfaces a Turnstile load failure accessibly', async () => {
    render(<SignupForm />)
    act(() => turnstile.props!.onError('load'))
    expect(screen.getAllByRole('alert').some((a) => /security check couldn’t load/i.test(a.textContent ?? ''))).toBe(true)
  })

  it('maps a server-side name error back to the Name field', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: 'invalid_name' }, 400))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    await waitFor(() => expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true'))
    expect(screen.getByLabelText('Name')).toHaveFocus()
  })

  it('maps server-side validation errors back to the right field', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: false, error: 'invalid_email' }, 400))
    const user = userEvent.setup()
    render(<SignupForm />)
    solveCaptcha()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: /join/i }))
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true'))
  })
})
