export type ClosureSaving = {
  period_start: string
  saved_cents: number
}

export type Withdrawal = {
  id: string
  label: string
  amount_cents: number
  withdrawn_on: string
}

export type Deposit = {
  id: string
  label: string
  amount_cents: number
  deposited_on: string
}

/**
 * Une ligne de l'historique de l'épargne : un versement à une clôture,
 * un versement libre (prime, cadeau…) ou un retrait
 */
export type SavingsMovement = {
  /** Unique, sert de key à React */
  key: string
  /** Début de la période pour une clôture, jour du versement ou du retrait sinon */
  day: string
  /** Positif pour un versement, négatif pour un retrait */
  amountCents: number
  /** Le versement libre d'origine ; null sinon */
  deposit: Deposit | null
  /** Le retrait d'origine ; null sinon */
  withdrawal: Withdrawal | null
}

/**
 * Regroupe les versements des clôtures, les versements libres et les retraits
 * dans un seul historique, du plus récent au plus ancien.
 * Une clôture sans épargne n'apparaît pas.
 */
export function buildSavingsHistory(
  closures: ClosureSaving[],
  deposits: Deposit[],
  withdrawals: Withdrawal[],
): SavingsMovement[] {
  const movements: SavingsMovement[] = []

  for (const closure of closures) {
    if (closure.saved_cents > 0) {
      movements.push({
        key: `closure-${closure.period_start}`,
        day: closure.period_start,
        amountCents: closure.saved_cents,
        deposit: null,
        withdrawal: null,
      })
    }
  }

  for (const deposit of deposits) {
    movements.push({
      key: `deposit-${deposit.id}`,
      day: deposit.deposited_on,
      amountCents: deposit.amount_cents,
      deposit,
      withdrawal: null,
    })
  }

  for (const withdrawal of withdrawals) {
    movements.push({
      key: `withdrawal-${withdrawal.id}`,
      day: withdrawal.withdrawn_on,
      amountCents: -withdrawal.amount_cents,
      deposit: null,
      withdrawal,
    })
  }

  // Les jours "2026-12-05" se trient comme du texte
  movements.sort((first, second) => second.day.localeCompare(first.day))
  return movements
}
