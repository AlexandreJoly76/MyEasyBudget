import { describe, expect, it } from 'vitest'
import { getDaysLeftLabel, getPeriod, listPastPeriods } from './period'

// Attention : en JavaScript, les mois commencent à 0. Décembre = 11, janvier = 0.
describe('getPeriod', () => {
  it('commence ce mois-ci si le jour de référence est passé', () => {
    const period = getPeriod(new Date(2026, 11, 14), 5)
    expect(period).toEqual({
      start: '2026-12-05',
      end: '2027-01-04',
      daysLeft: 22,
      previousStart: '2026-11-05',
      previousEnd: '2026-12-04',
    })
  })

  it("commence le mois dernier si le jour de référence n'est pas passé", () => {
    const period = getPeriod(new Date(2027, 0, 3), 5)
    expect(period).toEqual({
      start: '2026-12-05',
      end: '2027-01-04',
      daysLeft: 2,
      previousStart: '2026-11-05',
      previousEnd: '2026-12-04',
    })
  })

  it('démarre une nouvelle période le jour de référence', () => {
    const period = getPeriod(new Date(2027, 0, 5), 5)
    expect(period.start).toBe('2027-01-05')
  })

  it("retrouve la période d'avant, même l'année précédente", () => {
    const period = getPeriod(new Date(2027, 0, 10), 5)
    expect(period.previousStart).toBe('2026-12-05')
    expect(period.previousEnd).toBe('2027-01-04')
  })

  it("prend le dernier jour du mois si le jour n'existe pas", () => {
    const period = getPeriod(new Date(2027, 1, 10), 31)
    expect(period).toEqual({
      start: '2027-01-31',
      end: '2027-02-27',
      daysLeft: 18,
      previousStart: '2026-12-31',
      previousEnd: '2027-01-30',
    })
  })
})

describe('listPastPeriods', () => {
  it('liste les périodes terminées, de la plus récente à la plus ancienne', () => {
    // Foyer créé le 18 nov., on est le 10 janv., jour de référence 5
    const periods = listPastPeriods('2026-11-18', new Date(2027, 0, 10), 5)
    expect(periods).toEqual([
      { start: '2026-12-05', end: '2027-01-04' },
      { start: '2026-11-05', end: '2026-12-04' },
    ])
  })

  it('est vide pour un foyer créé pendant la période en cours', () => {
    expect(listPastPeriods('2026-12-20', new Date(2026, 11, 25), 5)).toEqual([])
  })

  it('compte la période où le foyer a été créé, même le dernier jour', () => {
    const periods = listPastPeriods('2026-12-04', new Date(2026, 11, 10), 5)
    expect(periods).toEqual([{ start: '2026-11-05', end: '2026-12-04' }])
  })
})

describe('getDaysLeftLabel', () => {
  it('met le singulier pour un seul jour', () => {
    expect(getDaysLeftLabel(1)).toBe('jour restant')
  })

  it('met le pluriel à partir de deux jours', () => {
    expect(getDaysLeftLabel(2)).toBe('jours restants')
    expect(getDaysLeftLabel(18)).toBe('jours restants')
  })
})
