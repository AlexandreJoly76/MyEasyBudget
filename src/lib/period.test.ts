import { describe, expect, it } from 'vitest'
import { getPeriod } from './period'

// Attention : en JavaScript, les mois commencent à 0. Décembre = 11, janvier = 0.
describe('getPeriod', () => {
  it('commence ce mois-ci si le jour de référence est passé', () => {
    const period = getPeriod(new Date(2026, 11, 14), 5)
    expect(period).toEqual({
      start: '2026-12-05',
      end: '2027-01-04',
      daysLeft: 22,
      previousStart: '2026-11-05',
    })
  })

  it("commence le mois dernier si le jour de référence n'est pas passé", () => {
    const period = getPeriod(new Date(2027, 0, 3), 5)
    expect(period).toEqual({
      start: '2026-12-05',
      end: '2027-01-04',
      daysLeft: 2,
      previousStart: '2026-11-05',
    })
  })

  it('démarre une nouvelle période le jour de référence', () => {
    const period = getPeriod(new Date(2027, 0, 5), 5)
    expect(period.start).toBe('2027-01-05')
  })

  it("retrouve la période d'avant, même l'année précédente", () => {
    const period = getPeriod(new Date(2027, 0, 10), 5)
    expect(period.previousStart).toBe('2026-12-05')
  })

  it("prend le dernier jour du mois si le jour n'existe pas", () => {
    const period = getPeriod(new Date(2027, 1, 10), 31)
    expect(period).toEqual({
      start: '2027-01-31',
      end: '2027-02-27',
      daysLeft: 18,
      previousStart: '2026-12-31',
    })
  })
})
