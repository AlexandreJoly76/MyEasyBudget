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
    expect(findTitle('Domino’s')).toBe("Domino's")
  })

  it('lit le « + » comme « plus »', () => {
    expect(findTitle('Canal+')).toBe('Canal+')
    expect(findTitle('Disney plus')).toBe('Disney+')
    expect(findTitle('Balade au canal du Midi')).toBeNull()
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
    expect(findTitle('But de Mbappé')).toBeNull()
    expect(findTitle('Total des courses')).toBeNull()
    expect(findTitle('Freebox')).toBe('Free')
  })

  it('reconnaît un mot courant quand il est écrit seul', () => {
    expect(findTitle('Free')).toBe('Free')
    expect(findTitle('Orange')).toBe('Orange')
    expect(findTitle('Menu sugar free')).toBeNull()
  })

  it('reconnaît les charges fixes', () => {
    expect(findTitle('Facture EDF')).toBe('EDF')
    expect(findTitle('Assurance MAIF')).toBe('MAIF')
    expect(findTitle('Loyer')).toBeNull()
  })

  it('reconnaît les abonnements aux IA, sans confondre Claude avec un prénom', () => {
    expect(findTitle('Abonnement ChatGPT')).toBe('ChatGPT')
    expect(findTitle('Claude')).toBe('Claude')
    expect(findTitle('Claude Pro')).toBe('Claude')
    expect(findTitle('Cadeau pour Claude')).toBeNull()
    expect(findTitle('Restaurant Le Mistral')).toBeNull()
    expect(findTitle('GitHub Copilot')).toBe('GitHub Copilot')
    expect(findTitle('Copilot')).toBe('Microsoft Copilot')
  })

  it('reconnaît Apple et ses services', () => {
    expect(findTitle('Apple')).toBe('Apple')
    expect(findTitle('Abonnement Apple TV')).toBe('Apple')
    expect(findTitle('iCloud')).toBe('Apple')
    // Le magasin passe avant le moyen de paiement
    expect(findTitle('Lidl avec Apple Pay')).toBe('Lidl')
  })

  it('ne trouve rien sans note ou pour une enseigne inconnue', () => {
    expect(findBrand(null)).toBeNull()
    expect(findBrand('Marché du samedi')).toBeNull()
  })
})
