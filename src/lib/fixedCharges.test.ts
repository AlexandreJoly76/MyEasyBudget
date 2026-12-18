import { describe, expect, it } from 'vitest'
import { sumActiveFixedCharges } from './fixedCharges'

describe('sumActiveFixedCharges', () => {
  it('additionne les charges actives', () => {
    const charges = [
      { amount_cents: 80000, is_paused: false },
      { amount_cents: 4500, is_paused: false },
    ]
    expect(sumActiveFixedCharges(charges)).toBe(84500)
  })

  it('ne compte pas les charges en pause', () => {
    const charges = [
      { amount_cents: 80000, is_paused: false },
      { amount_cents: 1999, is_paused: true },
    ]
    expect(sumActiveFixedCharges(charges)).toBe(80000)
  })

  it('renvoie 0 sans charge', () => {
    expect(sumActiveFixedCharges([])).toBe(0)
  })
})
