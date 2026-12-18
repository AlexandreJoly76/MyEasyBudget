import { eurosToCents } from './money'

export type EnvelopeStatus = 'ok' | 'warning' | 'over'

/**
 * Dit où en est une enveloppe par rapport à son budget :
 * - 'over' : budget dépassé (plus de 100 %) ;
 * - 'warning' : 75 % du budget atteint ou plus ;
 * - 'ok' : sinon.
 */
export function getEnvelopeStatus(
  spentCents: number,
  budgetCents: number,
): EnvelopeStatus {
  if (spentCents > budgetCents) {
    return 'over'
  }
  if (spentCents >= budgetCents * 0.75) {
    return 'warning'
  }
  return 'ok'
}

/**
 * Lit le budget tapé par le gestionnaire. Le budget est facultatif :
 * un champ vide donne null (« pas de budget »), sinon le montant en centimes.
 */
export function budgetTextToCents(text: string): number | null {
  if (text.trim() === '') {
    return null
  }
  return eurosToCents(text)
}

/** Traduit les erreurs de la base les plus courantes sur les enveloppes */
export function describeEnvelopeError(error: { code: string; message: string }): string {
  // 23505 : la règle unique (household_id, name) de la table categories
  if (error.code === '23505') {
    return 'Une enveloppe porte déjà ce nom.'
  }
  // 23503 : des dépenses pointent encore vers cette enveloppe
  if (error.code === '23503') {
    return "Cette enveloppe contient des dépenses : change-les d'enveloppe ou supprime-les d'abord."
  }
  return error.message
}

/**
 * Ce que deviendra l'enveloppe choisie, pendant qu'on saisit une dépense :
 * le montant qui y restera, ou de combien elle dépassera son budget (isOver).
 * null quand l'enveloppe n'a pas de budget : il n'y a rien à annoncer.
 */
export function getRemainingAfterExpense(
  budgetCents: number | null,
  spentCents: number,
  amountCents: number,
): { amountCents: number; isOver: boolean } | null {
  if (budgetCents === null) {
    return null
  }

  const remainingCents = budgetCents - spentCents - amountCents
  if (remainingCents < 0) {
    return { amountCents: -remainingCents, isOver: true }
  }
  return { amountCents: remainingCents, isOver: false }
}

/**
 * Les enveloppes à surveiller sur l'accueil : seulement celles qui ont un budget,
 * les plus entamées en premier (en part du budget), et au plus `count` enveloppes.
 */
export function pickEnvelopesToWatch<
  T extends { budgetCents: number | null; spentCents: number },
>(envelopes: T[], count: number): T[] {
  const withBudget = envelopes.filter((envelope) => envelope.budgetCents !== null)

  // La part du budget déjà dépensée : 0,5 = la moitié. Un budget de 0 € compte comme épuisé.
  function usedShare(envelope: T): number {
    if (envelope.budgetCents === null || envelope.budgetCents === 0) {
      return Infinity
    }
    return envelope.spentCents / envelope.budgetCents
  }

  const mostUsedFirst = [...withBudget].sort((a, b) => usedShare(b) - usedShare(a))
  return mostUsedFirst.slice(0, count)
}
