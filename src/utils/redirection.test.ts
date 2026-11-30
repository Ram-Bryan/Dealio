import { describe, expect, it } from 'vitest'

import { cibleRedirectionSure } from './redirection'

describe('cibleRedirectionSure', () => {
  it.each(['/accueil', '/annonces/123', '/profil/modifier?etape=2'])(
    'accepte le chemin interne %s',
    (cible) => {
      expect(cibleRedirectionSure(cible)).toBe(cible)
    },
  )

  it.each([
    '//evil.com',
    '/\\evil.com',
    'https://evil.com',
    'http://evil.com',
    'javascript:alert(1)',
    'accueil',
    '',
    ' /accueil',
  ])('refuse la cible non sûre %s', (cible) => {
    expect(cibleRedirectionSure(cible)).toBe('/accueil')
  })

  it.each([undefined, null, 42, {}, ['/accueil']])('refuse la cible non chaîne %s', (cible) => {
    expect(cibleRedirectionSure(cible)).toBe('/accueil')
  })

  it('respecte la cible par défaut fournie', () => {
    expect(cibleRedirectionSure('//evil.com', '/connexion')).toBe('/connexion')
  })
})
