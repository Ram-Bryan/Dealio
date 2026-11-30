import { describe, expect, it } from 'vitest'

import { formaterTelephoneMobile, normaliserTelephone, validerTelephone } from './telephone'

describe('normaliserTelephone', () => {
  it.each([
    ['034 12 345 67', '+261341234567'],
    ['34 12 345 67', '+261341234567'],
    ['0341234567', '+261341234567'],
    ['+261341234567', '+261341234567'],
    ['+261 34 12 345 67', '+261341234567'],
    ['034-12-345-67', '+261341234567'],
    ['', ''],
  ])('normalise %s en %s', (saisie, attendu) => {
    expect(normaliserTelephone(saisie)).toBe(attendu)
  })
})

describe('formaterTelephoneMobile', () => {
  it.each([
    ['0341234567', '34 12 345 67'],
    ['+261341234567', '34 12 345 67'],
    ['34 12 345 67', '34 12 345 67'],
    ['341', '34 1'],
    ['', ''],
  ])('formate %s en %s', (saisie, attendu) => {
    expect(formaterTelephoneMobile(saisie)).toBe(attendu)
  })
})

describe('validerTelephone', () => {
  it('accepte le format national affiché dans le champ', () => {
    expect(validerTelephone(normaliserTelephone('34 12 345 67'))).toBe(true)
  })

  it.each(['+261321234567', '+261331234567', '+261341234567', '+261371234567', '+261381234567'])(
    'accepte le numéro %s',
    (telephone) => {
      expect(validerTelephone(telephone)).toBe(true)
    },
  )

  it.each([
    '+261391234567',
    '+261301234567',
    '+26134123456',
    '+2613412345678',
    '0341234567',
    '',
  ])('refuse le numéro %s', (telephone) => {
    expect(validerTelephone(telephone)).toBe(false)
  })
})
