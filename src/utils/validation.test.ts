import { describe, expect, it } from 'vitest'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import {
  validerConditions,
  validerEmail,
  validerMotDePasse,
  validerMotDePasseSaisi,
  validerNom,
} from './validation'

describe('validerNom', () => {
  it('refuse un nom vide ou trop court', () => {
    expect(validerNom('   ')).toBe(MESSAGES_VALIDATION.nomRequis)
    expect(validerNom(' A ')).toBe(MESSAGES_VALIDATION.nomTropCourt)
  })

  it('refuse un nom trop long après trim', () => {
    expect(validerNom('a'.repeat(81))).toBe(MESSAGES_VALIDATION.nomTropLong)
  })

  it('accepte un nom dans les limites', () => {
    expect(validerNom(' Andry Rakoto ')).toBeNull()
    expect(validerNom('a'.repeat(80))).toBeNull()
  })
})

describe('validerEmail', () => {
  it('refuse un email vide ou invalide', () => {
    expect(validerEmail('')).toBe(MESSAGES_VALIDATION.emailRequis)
    expect(validerEmail('andry@exemple')).toBe(MESSAGES_VALIDATION.emailInvalide)
    expect(validerEmail('andry exemple.mg')).toBe(MESSAGES_VALIDATION.emailInvalide)
  })

  it('accepte un email valide', () => {
    expect(validerEmail(' andry@exemple.mg ')).toBeNull()
  })
})

describe('validerMotDePasse', () => {
  it('refuse un mot de passe vide ou court', () => {
    expect(validerMotDePasse('')).toBe(MESSAGES_VALIDATION.motDePasseRequis)
    expect(validerMotDePasse('12345')).toBe(MESSAGES_VALIDATION.motDePasseCourt)
  })

  it('accepte six caractères', () => {
    expect(validerMotDePasse('123456')).toBeNull()
  })
})

describe('validerMotDePasseSaisi', () => {
  it('refuse uniquement un mot de passe vide', () => {
    expect(validerMotDePasseSaisi('')).toBe(MESSAGES_VALIDATION.motDePasseRequis)
    expect(validerMotDePasseSaisi('   ')).toBe(MESSAGES_VALIDATION.motDePasseRequis)
    expect(validerMotDePasseSaisi('123')).toBeNull()
  })
})

describe('validerConditions', () => {
  it('refuse des conditions non acceptées', () => {
    expect(validerConditions(false)).toBe(MESSAGES_VALIDATION.conditionsRequises)
  })

  it('accepte des conditions acceptées', () => {
    expect(validerConditions(true)).toBeNull()
  })
})
