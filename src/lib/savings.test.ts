import { describe, expect, it } from 'vitest'
import { computeSavings } from './savings'

describe('computeSavings', () => {
  it('retire les charges fixes et les dépenses des salaires', () => {
    const savings = computeSavings({
      salaries: [215000, 180000], // 2 150 € + 1 800 €
      fixedCharges: [85000, 6000], // loyer 850 € + électricité 60 €
      expenses: [4250, 1990], // 42,50 € + 19,90 €
      budgets: [40000, 10000], // courses 400 € + loisirs 100 €
    })
    expect(savings).toEqual({ remainingCents: 297760, minimumCents: 254000 })
  })

  it('ignore les enveloppes sans budget', () => {
    const savings = computeSavings({
      salaries: [200000],
      fixedCharges: [],
      expenses: [],
      budgets: [null, 30000, null],
    })
    expect(savings.minimumCents).toBe(170000)
  })

  it('devient négatif quand le foyer dépense plus que ses revenus', () => {
    const savings = computeSavings({
      salaries: [100000],
      fixedCharges: [85000],
      expenses: [20000],
      budgets: [],
    })
    expect(savings.remainingCents).toBe(-5000)
  })

  it('vaut zéro quand rien n’est encore saisi', () => {
    const savings = computeSavings({
      salaries: [],
      fixedCharges: [],
      expenses: [],
      budgets: [],
    })
    expect(savings).toEqual({ remainingCents: 0, minimumCents: 0 })
  })
})
