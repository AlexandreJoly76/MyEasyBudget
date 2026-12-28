import { describe, expect, it } from 'vitest'
import { findBrand } from './brands'

function findTitle(note: string | null) {
  return findBrand(note)?.logo.title ?? null
}

describe('findBrand', () => {
  it('trouve l’enseigne au milieu d’une note', () => {
    expect(findTitle('Lidl')).toBe('Lidl')
    expect(findTitle('courses chez LIDL samedi')).toBe('Lidl')
  })

  it('ignore les accents et la ponctuation', () => {
    expect(findTitle('Intermarché')).toBe('Intermarche')
    expect(findTitle('E.Leclerc')).toBe('E.Leclerc')
    expect(findTitle('McDonald’s')).toBe("McDonald's")
    expect(findTitle('H&M')).toBe('H&M')
  })

  it('distingue Uber Eats d’Uber', () => {
    expect(findTitle('Uber Eats')).toBe('Uber Eats')
    expect(findTitle('Uber gare')).toBe('Uber')
  })

  it('ne cherche que des mots entiers', () => {
    expect(findTitle('Cadeau Hubert')).toBeNull()
  })

  it('ne confond pas un mot courant avec une enseigne', () => {
    expect(findTitle('Pain chez le boulanger')).toBeNull()
    expect(findTitle('Jus d’orange')).toBeNull()
    expect(findTitle('Cadeau Lydia')).toBeNull()
    expect(findTitle('Forfait Orange')).toBe('Orange')
  })

  it('ne trouve rien sans note ou pour une enseigne inconnue', () => {
    expect(findBrand(null)).toBeNull()
    expect(findBrand('Marché du samedi')).toBeNull()
  })
})
