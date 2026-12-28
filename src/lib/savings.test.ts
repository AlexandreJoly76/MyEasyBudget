import { describe, expect, it } from 'vitest'
import { computeSavings } from './savings'

describe('computeSavings', () => {
  it('met de côté le budget entier des enveloppes respectées', () => {
    const savings = computeSavings({
      salaries: [215000, 180000], // 2 150 € + 1 800 €
      fixedCharges: [85000, 6000], // loyer 850 € + électricité 60 €
      envelopes: [
        { budgetCents: 40000, spentCents: 4250 }, // courses : 42,50 € sur 400 €
        { budgetCents: 10000, spentCents: 1990 }, // loisirs : 19,90 € sur 100 €
      ],
    })
    expect(savings).toEqual({ afterEnvelopesCents: 254000, remainingCents: 297760 })
  })

  it('compte la dépense réelle quand une enveloppe dépasse son budget', () => {
    const savings = computeSavings({
      salaries: [300000],
      fixedCharges: [100000],
      envelopes: [
        { budgetCents: 60000, spentCents: 70000 }, // courses : 100 € de trop
        { budgetCents: 15000, spentCents: 0 },
      ],
    })
    expect(savings.afterEnvelopesCents).toBe(115000)
  })

  it('retire seulement les dépenses d’une enveloppe sans budget', () => {
    const savings = computeSavings({
      salaries: [200000],
      fixedCharges: [],
      envelopes: [
        { budgetCents: null, spentCents: 5000 },
        { budgetCents: 30000, spentCents: 0 },
        { budgetCents: null, spentCents: 0 },
      ],
    })
    expect(savings).toEqual({ afterEnvelopesCents: 165000, remainingCents: 195000 })
  })

  it('devient négatif quand le foyer dépense plus que ses revenus', () => {
    const savings = computeSavings({
      salaries: [100000],
      fixedCharges: [85000],
      envelopes: [{ budgetCents: null, spentCents: 20000 }],
    })
    expect(savings).toEqual({ afterEnvelopesCents: -5000, remainingCents: -5000 })
  })

  it('vaut zéro quand rien n’est encore saisi', () => {
    const savings = computeSavings({ salaries: [], fixedCharges: [], envelopes: [] })
    expect(savings).toEqual({ afterEnvelopesCents: 0, remainingCents: 0 })
  })
})
