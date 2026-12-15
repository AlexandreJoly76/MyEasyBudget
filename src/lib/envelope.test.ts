import { describe, expect, it } from 'vitest'
import { getEnvelopeStatus } from './envelope'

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
