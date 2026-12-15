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
