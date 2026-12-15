import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { ExpenseEditForm } from './ExpenseEditForm'
import { ConfirmDialog } from './ConfirmDialog'

type Expense = {
  id: string
  category_id: string
  amount_cents: number
  note: string | null
  spent_on: string
  created_by: string | null
  category: { name: string }
  author: { display_name: string } | null
}

type ExpenseListProps = {
  householdId: string
  userId: string
  isManager: boolean
}

export function ExpenseList({ householdId, userId, isManager }: ExpenseListProps) {
  const queryClient = useQueryClient()
  const [error, setError] = useState('')
  // La dépense en cours de modification ; null si aucune
  const [editingId, setEditingId] = useState<string | null>(null)
  // La dépense dont on demande la confirmation de suppression ; null si aucune
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null)

  const expenses = useQuery({
    queryKey: ['expenses', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select(
          'id, category_id, amount_cents, note, spent_on, created_by, category:categories(name), author:profiles(display_name)',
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

  async function deleteExpense(expense: Expense) {
    setExpenseToDelete(null)
    setError('')
    const { error } = await supabase.from('expenses').delete().eq('id', expense.id)

    if (error) {
      setError(error.message)
      return
    }
    await expenses.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  async function handleEditSaved() {
    setEditingId(null)
    await expenses.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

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

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <ul className="divide-y divide-line">
        {expenses.data.map((expense) => {
          const canChange = isManager || expense.created_by === userId

          if (expense.id === editingId) {
            return (
              <li key={expense.id}>
                <ExpenseEditForm
                  householdId={householdId}
                  expense={expense}
                  onSaved={handleEditSaved}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            )
          }

          return (
            <li key={expense.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold">{expense.category.name}</p>
                <p className="text-sm text-muted">
                  {formatDay(expense.spent_on)} ·{' '}
                  {expense.author?.display_name ?? 'Ancien membre'}
                </p>
                {expense.note && (
                  <p className="text-sm wrap-break-word">{expense.note}</p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p className="font-title font-bold">
                  {formatEuros(expense.amount_cents)}
                </p>
                {canChange && (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingId(expense.id)}
                      className="py-2 text-sm font-semibold text-brand"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpenseToDelete(expense)}
                      className="py-2 text-sm font-semibold text-danger"
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {expenseToDelete && (
        <ConfirmDialog
          title="Supprimer cette dépense ?"
          message={`${expenseToDelete.category.name} · ${formatEuros(expenseToDelete.amount_cents)}`}
          confirmLabel="Supprimer"
          onConfirm={() => deleteExpense(expenseToDelete)}
          onCancel={() => setExpenseToDelete(null)}
        />
      )}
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
