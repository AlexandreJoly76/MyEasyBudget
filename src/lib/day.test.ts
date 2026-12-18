import { describe, expect, it } from 'vitest'
import {
  formatDayWithWeekday,
  formatLongDay,
  formatRelativeDay,
  formatSpentOnLabel,
  formatShortDay,
  toLocalIsoDay,
} from './day'

describe('formatShortDay', () => {
  it('affiche le jour et le mois abrégé', () => {
    expect(formatShortDay('2026-12-05')).toBe('5 déc.')
  })

  it('garde le bon jour quel que soit le fuseau horaire', () => {
    expect(formatShortDay('2027-01-01')).toBe('1 janv.')
  })
})

describe('toLocalIsoDay', () => {
  it('écrit le jour au format de la base, avec des zéros', () => {
    expect(toLocalIsoDay(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('garde le jour local juste après minuit', () => {
    expect(toLocalIsoDay(new Date(2026, 11, 15, 0, 30))).toBe('2026-12-15')
  })
})

describe('formatDayWithWeekday', () => {
  it('ajoute le jour de la semaine', () => {
    expect(formatDayWithWeekday('2026-12-14')).toBe('lun. 14 déc.')
  })
})

describe('formatRelativeDay', () => {
  it("dit « Aujourd'hui » pour le jour même", () => {
    expect(formatRelativeDay('2026-12-18', '2026-12-18')).toBe("Aujourd'hui")
  })

  it('dit « Hier » pour la veille, même en changeant de mois', () => {
    expect(formatRelativeDay('2026-12-17', '2026-12-18')).toBe('Hier')
    expect(formatRelativeDay('2026-11-30', '2026-12-01')).toBe('Hier')
  })

  it('donne le jour de la semaine pour les jours plus anciens', () => {
    expect(formatRelativeDay('2026-12-14', '2026-12-18')).toBe('lun. 14 déc.')
  })
})

describe('formatSpentOnLabel', () => {
  it("écrit « Aujourd'hui » puis le jour en toutes lettres", () => {
    expect(formatSpentOnLabel('2026-12-18', '2026-12-18')).toBe(
      "Aujourd'hui, vendredi 18 décembre",
    )
  })

  it('écrit « Hier » pour la veille', () => {
    expect(formatSpentOnLabel('2026-12-17', '2026-12-18')).toBe('Hier, jeudi 17 décembre')
  })

  it('écrit seulement le jour pour une date plus ancienne', () => {
    expect(formatSpentOnLabel('2026-12-16', '2026-12-18')).toBe('mercredi 16 décembre')
  })
})

describe('formatLongDay', () => {
  it('écrit le jour de la semaine et le mois en toutes lettres', () => {
    expect(formatLongDay('2026-12-18')).toBe('vendredi 18 décembre')
  })
})
