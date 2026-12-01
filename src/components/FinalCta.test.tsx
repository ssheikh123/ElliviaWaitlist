import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LangProvider } from '../i18n/lang.tsx'
import { FinalCta } from './Sections.tsx'

vi.mock('../config.ts', async (orig) => {
  const real = await orig<typeof import('../config.ts')>()
  return { ...real, isSignupConfigured: true }
})
vi.mock('./TurnstileWidget.tsx', () => ({ TurnstileWidget: () => <div data-testid="turnstile" /> }))

afterEach(() => window.history.replaceState(null, '', '/'))

function renderCta(lang: 'en' | 'es' = 'en') {
  return render(
    <LangProvider page="home" initial={lang}>
      <FinalCta />
    </LangProvider>,
  )
}

describe('download / waitlist switch', () => {
  it('starts on the download card and loads no form until the waitlist is opened', () => {
    renderCta()
    expect(screen.getByRole('tab', { name: 'Download the app' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Join the waitlist' })).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('link', { name: /download on the app store/i })).toBeVisible()
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
    expect(screen.queryByTestId('turnstile')).not.toBeInTheDocument()
  })

  it('switches to the waitlist form with the “where did you hear” question, and back', async () => {
    const user = userEvent.setup()
    renderCta()
    await user.click(screen.getByRole('tab', { name: 'Join the waitlist' }))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Join the Ellivia waitlist.')
    expect(screen.getByRole('form', { name: 'Join the Ellivia waitlist' })).toBeVisible()
    expect(screen.getByRole('group', { name: 'Where did you hear about Ellivia?' })).toBeVisible()
    expect(screen.queryByRole('link', { name: /download on the app store/i })).not.toBeInTheDocument()

    // What was typed survives switching away and back.
    await user.type(screen.getByLabelText('Name'), 'Jane')
    await user.click(screen.getByRole('tab', { name: 'Download the app' }))
    expect(screen.getByRole('link', { name: /download on the app store/i })).toBeVisible()
    await user.click(screen.getByRole('tab', { name: 'Join the waitlist' }))
    expect(screen.getByLabelText('Name')).toHaveValue('Jane')
  })

  it('works from the keyboard with arrow keys', async () => {
    const user = userEvent.setup()
    renderCta()
    screen.getByRole('tab', { name: 'Download the app' }).focus()
    await user.keyboard('{ArrowRight}')
    const waitlist = screen.getByRole('tab', { name: 'Join the waitlist' })
    expect(waitlist).toHaveFocus()
    expect(waitlist).toHaveAttribute('aria-selected', 'true')
    expect(waitlist).toHaveAttribute('tabindex', '0')
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Download the app' })).toHaveFocus()
  })

  it('opens on the waitlist from a #waitlist link', () => {
    window.history.replaceState(null, '', '/#waitlist')
    renderCta()
    expect(screen.getByRole('tab', { name: 'Join the waitlist' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('form')).toBeVisible()
  })

  it('is translated into Spanish', async () => {
    const user = userEvent.setup()
    renderCta('es')
    await user.click(screen.getByRole('tab', { name: 'Lista de espera' }))
    expect(screen.getByRole('group', { name: '¿Cómo se enteró de Ellivia?' })).toBeVisible()
    expect(screen.getByRole('radio', { name: 'Clase universitaria' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Amigos o familia' })).toBeInTheDocument()
  })
})
