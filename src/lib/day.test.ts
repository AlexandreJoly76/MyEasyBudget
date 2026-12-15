import { describe, expect, it } from 'vitest'
import { formatShortDay } from './day'

describe('formatShortDay', () => {
  it('affiche le jour et le mois abrégé', () => {
    expect(formatShortDay('2026-12-05')).toBe('5 déc.')
  })

  it('garde le bon jour quel que soit le fuseau horaire', () => {
    expect(formatShortDay('2027-01-01')).toBe('1 janv.')
  })
})
