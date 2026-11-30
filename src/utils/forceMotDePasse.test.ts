import { describe, expect, it } from 'vitest'

import { calculerForceMotDePasse } from './forceMotDePasse'

describe('calculerForceMotDePasse', () => {
  it.each([
    ['', 0],
    ['12345', 1],
    ['abcdef', 2],
    ['abcdefg', 2],
    ['abcdef1', 2],
    ['abcdefg1', 2],
  ])('donne le niveau %s pour %s', (motDePasse, attendu) => {
    expect(calculerForceMotDePasse(motDePasse)).toBe(attendu)
  })

  it.each(['abcdefg12', 'MotDePasse!', 'bonjour12345'])('donne le niveau 3 pour %s', (motDePasse) => {
    expect(calculerForceMotDePasse(motDePasse)).toBe(3)
  })
})
