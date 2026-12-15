import { describe, expect, it } from 'vitest'
import { groupExpensesByDay } from './expenseHistory'

describe('groupExpensesByDay', () => {
  it('regroupe les dépenses du même jour et additionne leur total', () => {
    const expenses = [
      { id: 'a', spent_on: '2026-12-14', amount_cents: 2450 },
      { id: 'b', spent_on: '2026-12-14', amount_cents: 1000 },
      { id: 'c', spent_on: '2026-12-12', amount_cents: 500 },
    ]
    const days = groupExpensesByDay(expenses)

    expect(days).toHaveLength(2)
    expect(days[0].day).toBe('2026-12-14')
    expect(days[0].totalCents).toBe(3450)
    expect(days[0].expenses.map((expense) => expense.id)).toEqual(['a', 'b'])
    expect(days[1].totalCents).toBe(500)
  })

  it('renvoie une liste vide sans dépense', () => {
    expect(groupExpensesByDay([])).toEqual([])
  })
})
