import { describe, expect, it } from 'vitest'
import { shouldUseDarkTheme, toThemeChoice } from './theme'

describe('toThemeChoice', () => {
  it('reprend un choix clair ou sombre enregistré', () => {
    expect(toThemeChoice('light')).toBe('light')
    expect(toThemeChoice('dark')).toBe('dark')
  })

  it('suit le téléphone quand rien n’est enregistré', () => {
    expect(toThemeChoice(null)).toBe('system')
  })

  it('suit le téléphone pour une valeur inconnue', () => {
    expect(toThemeChoice('bleu')).toBe('system')
  })
})

describe('shouldUseDarkTheme', () => {
  it('force le sombre, même si le téléphone est en clair', () => {
    expect(shouldUseDarkTheme('dark', false)).toBe(true)
  })

  it('force le clair, même si le téléphone est en sombre', () => {
    expect(shouldUseDarkTheme('light', true)).toBe(false)
  })

  it('suit le téléphone en automatique', () => {
    expect(shouldUseDarkTheme('system', true)).toBe(true)
    expect(shouldUseDarkTheme('system', false)).toBe(false)
  })
})
