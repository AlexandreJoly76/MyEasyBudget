type SavingsInput = {
  /** Salaires de la période, en centimes */
  salaries: number[]
  /** Charges fixes du foyer, en centimes */
  fixedCharges: number[]
  /** Dépenses de la période, en centimes */
  expenses: number[]
  /** Budget de chaque enveloppe, en centimes ; null si l'enveloppe n'a pas de budget */
  budgets: (number | null)[]
}

/**
 * Calcule ce que le foyer peut économiser sur la période :
 * - remainingCents : salaires − charges fixes − dépenses déjà faites ;
 * - minimumCents : salaires − charges fixes − budgets des enveloppes,
 *   c'est-à-dire ce qui reste si chaque enveloppe est dépensée en entier.
 */
export function computeSavings({
  salaries,
  fixedCharges,
  expenses,
  budgets,
}: SavingsInput) {
  // Une enveloppe sans budget ne réserve rien
  const budgetsTotal = sumCents(budgets.filter((budget) => budget !== null))
  const availableCents = sumCents(salaries) - sumCents(fixedCharges)

  return {
    remainingCents: availableCents - sumCents(expenses),
    minimumCents: availableCents - budgetsTotal,
  }
}

/** Additionne des montants en centimes */
export function sumCents(amounts: number[]): number {
  let total = 0
  for (const amount of amounts) {
    total += amount
  }
  return total
}
