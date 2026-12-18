import { describe, expect, it } from 'vitest'
import { cleanDisplayName, getInitial } from './profile'

describe('cleanDisplayName', () => {
  it('retire les espaces autour du pseudo', () => {
    expect(cleanDisplayName('  Alex  ')).toBe('Alex')
  })

  it('remplace les espaces en double par un seul', () => {
    expect(cleanDisplayName('Alex   le   chef')).toBe('Alex le chef')
  })

  it('renvoie une chaîne vide pour un pseudo fait d’espaces', () => {
    expect(cleanDisplayName('    ')).toBe('')
  })
})

describe('getInitial', () => {
  it('renvoie la première lettre en majuscule', () => {
    expect(getInitial('alex')).toBe('A')
  })

  it('garde un emoji entier', () => {
    expect(getInitial('🐱 Minou')).toBe('🐱')
  })

  it('renvoie « ? » pour un pseudo vide', () => {
    expect(getInitial('')).toBe('?')
  })
})
