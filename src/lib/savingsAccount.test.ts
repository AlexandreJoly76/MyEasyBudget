import { describe, expect, it } from 'vitest'
import { sumCents } from './savings'
import { buildSavingsHistory } from './savingsAccount'

const repair = {
  id: 'r1',
  label: 'Réparation voiture',
  amount_cents: 30000,
  withdrawn_on: '2026-12-10',
}

const bonus = {
  id: 'd1',
  label: 'Prime de fin d’année',
  amount_cents: 15000,
  deposited_on: '2026-12-15',
}

describe('buildSavingsHistory', () => {
  it('mélange versements et retraits, du plus récent au plus ancien', () => {
    const closures = [
      { period_start: '2026-10-05', saved_cents: 20000 },
      { period_start: '2026-11-05', saved_cents: 50000 },
    ]
    const history = buildSavingsHistory(closures, [], [repair])

    expect(history.map((movement) => movement.day)).toEqual([
      '2026-12-10',
      '2026-11-05',
      '2026-10-05',
    ])
    expect(history[0].amountCents).toBe(-30000)
    expect(history[0].withdrawal).toBe(repair)
    expect(history[1].withdrawal).toBeNull()
  })

  it('permet de calculer le solde : versements moins retraits', () => {
    const closures = [{ period_start: '2026-11-05', saved_cents: 50000 }]
    const history = buildSavingsHistory(closures, [], [repair])
    expect(sumCents(history.map((movement) => movement.amountCents))).toBe(20000)
  })

  it("n'affiche pas une clôture sans épargne", () => {
    const closures = [{ period_start: '2026-11-05', saved_cents: 0 }]
    expect(buildSavingsHistory(closures, [], [])).toEqual([])
  })

  it('ajoute les versements libres en positif, à leur date', () => {
    const closures = [{ period_start: '2026-11-05', saved_cents: 50000 }]
    const history = buildSavingsHistory(closures, [bonus], [repair])

    expect(history.map((movement) => movement.day)).toEqual([
      '2026-12-15',
      '2026-12-10',
      '2026-11-05',
    ])
    expect(history[0].amountCents).toBe(15000)
    expect(history[0].deposit).toBe(bonus)
    expect(history[0].withdrawal).toBeNull()
    // 500 € de clôture + 150 € de prime − 300 € de réparation
    expect(sumCents(history.map((movement) => movement.amountCents))).toBe(35000)
  })
})
