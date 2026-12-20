// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { trackEvent } from './track'

describe('trackEvent', () => {
  const umamiTrack = vi.fn()

  beforeEach(() => {
    umamiTrack.mockClear()
    vi.stubGlobal('document', {
      referrer: 'https://referrer.test/',
    })
    vi.stubGlobal('window', {
      innerWidth: 1200,
      location: {
        href: 'https://selio.test/app/varor',
        pathname: '/app/varor',
      },
      umami: { track: umamiTrack },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('no-ops when umami is absent', () => {
    vi.stubGlobal('window', {
      innerWidth: 1200,
      location: {
        href: 'https://selio.test/app/varor',
        pathname: '/app/varor',
      },
    })
    trackEvent('login_click')
    expect(umamiTrack).not.toHaveBeenCalled()
  })

  it('calls umami.track with event name and metadata when umami is present', () => {
    trackEvent('product_created')

    expect(umamiTrack).toHaveBeenCalledWith(
      'product_created',
      expect.objectContaining({
        device_type: 'desktop',
        screen_category: '>=1024',
        url: 'https://selio.test/app/varor',
        path: '/app/varor',
        referrer: 'https://referrer.test/',
      }),
    )
  })

  it('forwards login_success props to umami', () => {
    trackEvent('login_success', { demo: true })

    expect(umamiTrack).toHaveBeenCalledWith(
      'login_success',
      expect.objectContaining({ demo: true }),
    )
  })
})