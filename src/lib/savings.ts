type SavingsInput = {
  /** Salaires de la période, en centimes */
  salaries: number[]
  /** Charges fixes du foyer, en centimes */
  fixedCharges: number[]
  /** Budget (null si l'enveloppe n'en a pas) et dépenses de la période, en centimes */
  envelopes: { budgetCents: number | null; spentCents: number }[]
}

/**
 * Calcule ce que le foyer peut économiser sur la période :
 * - afterEnvelopesCents : salaires − charges fixes − coût des enveloppes,
 *   c'est-à-dire ce qui restera si chaque enveloppe est dépensée en entier ;
 * - remainingCents : salaires − charges fixes − dépenses déjà faites.
 */
export function computeSavings({ salaries, fixedCharges, envelopes }: SavingsInput) {
  const availableCents = sumCents(salaries) - sumCents(fixedCharges)
  const spentCents = sumCents(envelopes.map((envelope) => envelope.spentCents))
  const envelopesCostCents = sumCents(
    envelopes.map((envelope) =>
      getEnvelopeCostCents(envelope.budgetCents, envelope.spentCents),
    ),
  )

  return {
    afterEnvelopesCents: availableCents - envelopesCostCents,
    remainingCents: availableCents - spentCents,
  }
}

/** Ce qu'une enveloppe coûtera au foyer sur la période */
function getEnvelopeCostCents(budgetCents: number | null, spentCents: number): number {
  // Sans budget, l'enveloppe ne réserve rien : elle coûte ce qui y est dépensé
  if (budgetCents === null) {
    return spentCents
  }
  // Son budget est mis de côté en entier ; si elle le dépasse, on compte la dépense réelle
  return Math.max(budgetCents, spentCents)
}

/** Additionne des montants en centimes */
export function sumCents(amounts: number[]): number {
  let total = 0
  for (const amount of amounts) {
    total += amount
  }
  return total
}
