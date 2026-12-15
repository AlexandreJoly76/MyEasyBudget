import { describe, expect, it } from 'vitest'
import { formatAmount, formatEuros, eurosToCents, centsToEurosText } from './money'

// Intl.NumberFormat sépare les milliers avec une « espace fine insécable »
// (le caractère Unicode U+202F), et non avec une espace normale.
const NNBSP = '\u202F'

describe('formatAmount', () => {
  it('affiche les centimes quand il y en a', () => {
    expect(formatAmount(226880)).toBe(`2${NNBSP}268,80`)
  })

  it("n'affiche pas de décimales pour un montant rond", () => {
    expect(formatAmount(174000)).toBe(`1${NNBSP}740`)
  })

  it('affiche les petits montants correctement', () => {
    expect(formatAmount(2450)).toBe('24,50')
  })
})

describe('formatEuros', () => {
  it('ajoute le symbole €', () => {
    expect(formatEuros(174000)).toBe(`1${NNBSP}740 €`)
  })
})

describe('eurosToCents', () => {
  it('accepte la virgule et le point', () => {
    expect(eurosToCents('24,50')).toBe(2450)
    expect(eurosToCents('24.50')).toBe(2450)
  })

  it("corrige les erreurs d'arrondi de JavaScript", () => {
    expect(eurosToCents('19,99')).toBe(1999)
  })

  it("renvoie NaN si ce n'est pas un nombre", () => {
    expect(eurosToCents('abc')).toBeNaN()
  })
})

describe('centsToEurosText', () => {
  it('écrit le montant avec une virgule, sans espace', () => {
    expect(centsToEurosText(118050)).toBe('1180,5')
    expect(centsToEurosText(118000)).toBe('1180')
  })

  it('redonne le même montant avec eurosToCents', () => {
    expect(eurosToCents(centsToEurosText(1999))).toBe(1999)
  })
})
