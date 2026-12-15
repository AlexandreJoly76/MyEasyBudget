import { describe, expect, it } from 'vitest'
import { budgetTextToCents, describeEnvelopeError, getEnvelopeStatus } from './envelope'

// Budget de 400 € pour tous les tests
describe('getEnvelopeStatus', () => {
  it('est ok sous 75 % du budget', () => {
    expect(getEnvelopeStatus(29999, 40000)).toBe('ok')
  })

  it('prévient à partir de 75 % du budget', () => {
    expect(getEnvelopeStatus(30000, 40000)).toBe('warning')
  })

  it('prévient encore quand le budget est tout juste atteint', () => {
    expect(getEnvelopeStatus(40000, 40000)).toBe('warning')
  })

  it('signale un dépassement au-delà du budget', () => {
    expect(getEnvelopeStatus(40001, 40000)).toBe('over')
  })
})

describe('budgetTextToCents', () => {
  it('donne null quand le champ est vide : pas de budget', () => {
    expect(budgetTextToCents('')).toBeNull()
    expect(budgetTextToCents('   ')).toBeNull()
  })

  it('donne le budget en centimes', () => {
    expect(budgetTextToCents('400')).toBe(40000)
    expect(budgetTextToCents('12,50')).toBe(1250)
  })
})

describe('describeEnvelopeError', () => {
  it('explique un nom déjà utilisé', () => {
    const error = { code: '23505', message: 'duplicate key value' }
    expect(describeEnvelopeError(error)).toBe('Une enveloppe porte déjà ce nom.')
  })

  it('explique une enveloppe qui contient des dépenses', () => {
    const error = { code: '23503', message: 'violates foreign key constraint' }
    expect(describeEnvelopeError(error)).toContain('contient des dépenses')
  })

  it("garde le message d'origine pour les autres erreurs", () => {
    const error = { code: '42501', message: 'permission denied' }
    expect(describeEnvelopeError(error)).toBe('permission denied')
  })
})
