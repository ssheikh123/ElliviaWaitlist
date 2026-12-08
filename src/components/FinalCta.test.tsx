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

describe('Version 2 waitlist / Version 1 download switch', () => {
  it('starts on the Version 2 waitlist, listed first, with what Version 2 adds', () => {
    renderCta()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(['Version 2 waitlist', 'Download Version 1'])
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Be first to get Ellivia Version 2.')
    expect(screen.getByText('Home screen widgets')).toBeInTheDocument()
    expect(screen.getByText('Personalized application timeline')).toBeInTheDocument()
    expect(screen.getByText('Take care of your medical bill with confidence')).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Join the Ellivia waitlist' })).toBeVisible()
    expect(screen.getByRole('group', { name: 'Where did you hear about Ellivia?' })).toBeVisible()
    expect(screen.queryByRole('link', { name: /download on the app store/i })).not.toBeInTheDocument()
  })

  it('switches to the Version 1 download and back, keeping what was typed', async () => {
    const user = userEvent.setup()
    renderCta()
    await user.type(screen.getByLabelText('Name'), 'Jane')
    await user.click(screen.getByRole('tab', { name: 'Download Version 1' }))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Version 1 is on the App Store now.')
    expect(screen.getByRole('link', { name: /download on the app store/i })).toBeVisible()
    expect(screen.queryByText('Home screen widgets')).not.toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Version 2 waitlist' }))
    expect(screen.getByLabelText('Name')).toHaveValue('Jane')
  })

  it('works from the keyboard with arrow keys', async () => {
    const user = userEvent.setup()
    renderCta()
    screen.getByRole('tab', { name: 'Version 2 waitlist' }).focus()
    await user.keyboard('{ArrowRight}')
    const download = screen.getByRole('tab', { name: 'Download Version 1' })
    expect(download).toHaveFocus()
    expect(download).toHaveAttribute('aria-selected', 'true')
    expect(download).toHaveAttribute('tabindex', '0')
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Version 2 waitlist' })).toHaveFocus()
  })

  it('opens on the download from a #download link', () => {
    window.history.replaceState(null, '', '/#download')
    renderCta()
    expect(screen.getByRole('tab', { name: 'Download Version 1' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('link', { name: /download on the app store/i })).toBeVisible()
  })

  it('is translated into Spanish', () => {
    renderCta('es')
    expect(screen.getByRole('tab', { name: 'Lista versión 2' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Descargar versión 1' })).toBeInTheDocument()
    expect(screen.getByText('Widgets en la pantalla de inicio')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '¿Cómo se enteró de Ellivia?' })).toBeVisible()
  })
})
