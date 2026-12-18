import { describe, expect, it } from 'vitest'
import { getScreenTitle } from './screens'

describe('getScreenTitle', () => {
  it("affiche le nom du foyer sur l'accueil", () => {
    expect(getScreenTitle('/', 'Budget du foyer')).toBe('Budget du foyer')
  })

  it("affiche le nom de l'écran ailleurs", () => {
    expect(getScreenTitle('/enveloppes', 'Budget du foyer')).toBe('Enveloppes')
    expect(getScreenTitle('/ajouter', 'Budget du foyer')).toBe('Nouvelle dépense')
  })
})
