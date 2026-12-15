import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { EXPENSE_COLUMNS, ExpenseRow, type Expense } from './ExpenseRow'

type ExpenseListProps = {
  householdId: string
  userId: string
  isManager: boolean
}

/** Les 20 dernières dépenses du foyer, sur l'accueil */
export function ExpenseList({ householdId, userId, isManager }: ExpenseListProps) {
  const expenses = useQuery({
    queryKey: ['expenses', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select(EXPENSE_COLUMNS)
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
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Dernières dépenses</h2>
        <Link to="/historique" className="py-2 text-sm font-bold text-brand">
          Tout l'historique ›
        </Link>
      </div>

      {expenses.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune dépense pour le moment.</p>
      )}

      <ul className="divide-y divide-line">
        {expenses.data.map((expense) => (
          <ExpenseRow
            key={expense.id}
            householdId={householdId}
            expense={expense}
            canChange={isManager || expense.created_by === userId}
            showDay={true}
          />
        ))}
      </ul>
    </section>
  )
}
