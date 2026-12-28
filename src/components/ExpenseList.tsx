import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { formatRelativeDay, toLocalIsoDay } from '../lib/day'
import { EXPENSE_COLUMNS, type Expense } from './ExpenseRow'
import { BrandOrIcon } from './BrandOrIcon'
import { MemberAvatar } from './MemberAvatar'

/** Les 5 dernières dépenses du foyer, sur l'accueil. On les modifie depuis l'Historique. */
export function ExpenseList({ householdId }: { householdId: string }) {
  const [today] = useState(() => toLocalIsoDay(new Date()))

  const expenses = useQuery({
    queryKey: ['expenses', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select(EXPENSE_COLUMNS)
        .eq('household_id', householdId)
        .order('spent_on', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5)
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
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-title text-2xl">Dernières dépenses</h2>
        <Link to="/historique" className="py-2 text-sm font-bold text-brand">
          Historique
        </Link>
      </div>

      {expenses.data.length === 0 && (
        <p className="mt-2 text-sm text-muted">Aucune dépense pour le moment.</p>
      )}

      {expenses.data.length > 0 && (
        <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface px-4">
          {expenses.data.map((expense) => {
            // La note dit le mieux ce qu'était la dépense (« Lidl ») ; à défaut, l'enveloppe
            let title = expense.category.name
            if (expense.note) {
              title = expense.note
            }
            const authorName = expense.author?.display_name ?? 'Ancien membre'

            return (
              <li key={expense.id} className="flex items-center gap-3 py-3">
                <BrandOrIcon
                  text={expense.note}
                  icon={expense.category.icon}
                  color={expense.category.color}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                    <span className="shrink-0">
                      {formatRelativeDay(expense.spent_on, today)}
                    </span>
                    <MemberAvatar
                      householdId={householdId}
                      userId={expense.created_by}
                      displayName={authorName}
                      sizeClasses="size-5 text-[11px]"
                    />
                    <span className="truncate">{authorName}</span>
                  </p>
                </div>
                <p className="shrink-0 font-title text-lg">
                  −{formatEuros(expense.amount_cents)}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
