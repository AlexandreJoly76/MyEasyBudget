import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'

type Expense = {
  id: string
  amount_cents: number
  note: string | null
  spent_on: string
  category: { name: string }
  author: { display_name: string } | null
}

export function ExpenseList({ householdId }: { householdId: string }) {
  const expenses = useQuery({
    queryKey: ['expenses', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select(
          'id, amount_cents, note, spent_on, category:categories(name), author:profiles(display_name)',
        )
        .eq('household_id', householdId)
        .order('spent_on', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(20)
        .overrideTypes<Expense[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  if (expenses.isPending) return null

  if (expenses.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les dépenses : {expenses.error.message}
      </p>
    )
  }

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Dernières dépenses</h2>

      {expenses.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune dépense pour le moment.</p>
      )}

      <ul className="divide-y divide-line">
        {expenses.data.map((expense) => (
          <li key={expense.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-semibold">{expense.category.name}</p>
              <p className="text-sm text-muted">
                {formatDay(expense.spent_on)} ·{' '}
                {expense.author?.display_name ?? 'Ancien membre'}
              </p>
              {expense.note && <p className="text-sm wrap-break-word">{expense.note}</p>}
            </div>
            <p className="shrink-0 font-title font-bold">
              {formatEuros(expense.amount_cents)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "2026-12-14" → "lun. 14 déc." */
function formatDay(day: string): string {
  return new Date(day).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}
