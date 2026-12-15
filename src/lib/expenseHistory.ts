type DatedExpense = {
  spent_on: string
  amount_cents: number
}

/** Les dépenses d'un même jour, avec leur total */
export type ExpenseDay<T> = {
  day: string
  totalCents: number
  expenses: T[]
}

/**
 * Regroupe des dépenses par jour, en gardant leur ordre.
 * Les dépenses doivent déjà être triées par jour (c'est le cas quand la base les trie).
 */
export function groupExpensesByDay<T extends DatedExpense>(
  expenses: T[],
): ExpenseDay<T>[] {
  const days: ExpenseDay<T>[] = []

  for (const expense of expenses) {
    const lastDay = days.at(-1)
    if (lastDay && lastDay.day === expense.spent_on) {
      lastDay.expenses.push(expense)
      lastDay.totalCents += expense.amount_cents
    } else {
      days.push({
        day: expense.spent_on,
        totalCents: expense.amount_cents,
        expenses: [expense],
      })
    }
  }

  return days
}
