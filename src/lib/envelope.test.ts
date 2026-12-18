import { describe, expect, it } from 'vitest'
import {
  budgetTextToCents,
  describeEnvelopeError,
  describeRemainingAfterExpense,
  getEnvelopeStatus,
  pickEnvelopesToWatch,
} from './envelope'

// Budget de 400 € pour tous les tests
describe('getEnvelopeStatus', () => {
  it('est ok sous 75 % du budget', () => {
    expect(getEnvelopeStatus(29999, 40000)).toBe('ok')
  })

  it('prévient à partir de 75 % du budget', () => {
    expect(getEnvelopeStatus(30000, 40000)).toBe('warning')
  })

  it('prévient encore quand le budget est tout juste atteint', () => {
    expect(getEnvelopeStatus(40000, 40000)).toBe('warning')
  })

  it('signale un dépassement au-delà du budget', () => {
    expect(getEnvelopeStatus(40001, 40000)).toBe('over')
  })
})

describe('budgetTextToCents', () => {
  it('donne null quand le champ est vide : pas de budget', () => {
    expect(budgetTextToCents('')).toBeNull()
    expect(budgetTextToCents('   ')).toBeNull()
  })

  it('donne le budget en centimes', () => {
    expect(budgetTextToCents('400')).toBe(40000)
    expect(budgetTextToCents('12,50')).toBe(1250)
  })
})

describe('describeEnvelopeError', () => {
  it('explique un nom déjà utilisé', () => {
    const error = { code: '23505', message: 'duplicate key value' }
    expect(describeEnvelopeError(error)).toBe('Une enveloppe porte déjà ce nom.')
  })

  it('explique une enveloppe qui contient des dépenses', () => {
    const error = { code: '23503', message: 'violates foreign key constraint' }
    expect(describeEnvelopeError(error)).toContain('contient des dépenses')
  })

  it("garde le message d'origine pour les autres erreurs", () => {
    const error = { code: '42501', message: 'permission denied' }
    expect(describeEnvelopeError(error)).toBe('permission denied')
  })
})

describe('describeRemainingAfterExpense', () => {
  // Courses : 600 € de budget, 312,40 € déjà dépensés
  it("annonce ce qui restera dans l'enveloppe", () => {
    expect(describeRemainingAfterExpense('Courses', 60000, 31240, 2450)).toEqual({
      message: 'Il restera 263,10 € dans Courses.',
      isOver: false,
    })
  })

  it("annonce 0 € quand la dépense vide juste l'enveloppe", () => {
    expect(describeRemainingAfterExpense('Courses', 60000, 31240, 28760)).toEqual({
      message: 'Il restera 0 € dans Courses.',
      isOver: false,
    })
  })

  it('prévient quand la dépense fait dépasser le budget', () => {
    expect(describeRemainingAfterExpense('Santé', 8000, 7000, 2450)).toEqual({
      message: 'Santé dépassera son budget de 14,50 €.',
      isOver: true,
    })
  })

  it('ne dit rien pour une enveloppe sans budget', () => {
    expect(describeRemainingAfterExpense('Logement', null, 0, 2450)).toBeNull()
  })
})

describe('pickEnvelopesToWatch', () => {
  const courses = { name: 'Courses', budgetCents: 60000, spentCents: 31240 } // 52 %
  const sante = { name: 'Santé', budgetCents: 8000, spentCents: 9450 } // 118 %
  const loisirs = { name: 'Loisirs', budgetCents: 15000, spentCents: 4100 } // 27 %
  const logement = { name: 'Logement', budgetCents: null, spentCents: 0 }

  it('met les enveloppes les plus entamées en premier', () => {
    const picked = pickEnvelopesToWatch([courses, loisirs, sante], 4)
    expect(picked.map((envelope) => envelope.name)).toEqual([
      'Santé',
      'Courses',
      'Loisirs',
    ])
  })

  it('laisse de côté les enveloppes sans budget', () => {
    const picked = pickEnvelopesToWatch([logement, courses], 4)
    expect(picked.map((envelope) => envelope.name)).toEqual(['Courses'])
  })

  it('en garde au plus le nombre demandé', () => {
    expect(pickEnvelopesToWatch([courses, loisirs, sante], 2)).toHaveLength(2)
  })
})
