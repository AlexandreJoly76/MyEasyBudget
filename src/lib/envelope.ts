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
