import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { formatDayWithWeekday } from '../lib/day'
import { ExpenseEditForm } from './ExpenseEditForm'
import { ConfirmDialog } from './ConfirmDialog'
import { EnvelopeIcon } from './EnvelopeIcon'

export type Expense = {
  id: string
  category_id: string
  amount_cents: number
  note: string | null
  spent_on: string
  created_by: string | null
  category: { name: string; icon: string; color: string }
  author: { display_name: string } | null
}

/** Les colonnes à lire pour afficher une dépense avec ExpenseRow */
export const EXPENSE_COLUMNS =
  'id, category_id, amount_cents, note, spent_on, created_by, category:categories(name, icon, color), author:profiles(display_name)'

type ExpenseRowProps = {
  householdId: string
  expense: Expense
  /** Vrai pour l'auteur de la dépense et pour le gestionnaire */
  canChange: boolean
  /** Faux quand la liste est déjà regroupée par jour */
  showDay: boolean
}

/** Une dépense dans une liste, avec ses boutons Modifier et Supprimer */
export function ExpenseRow({
  householdId,
  expense,
  canChange,
  showDay,
}: ExpenseRowProps) {
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [error, setError] = useState('')

  // Une dépense compte dans les listes, le montant économisable et les enveloppes
  async function refreshAfterChange() {
    await queryClient.invalidateQueries({ queryKey: ['expenses'] })
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  async function handleEditSaved() {
    setIsEditing(false)
    await refreshAfterChange()
  }

  async function deleteExpense() {
    setIsConfirmingDelete(false)
    setError('')
    const { error } = await supabase.from('expenses').delete().eq('id', expense.id)

    if (error) {
      setError(error.message)
      return
    }
    await refreshAfterChange()
  }

  if (isEditing) {
    return (
      <li>
        <ExpenseEditForm
          householdId={householdId}
          expense={expense}
          onSaved={handleEditSaved}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    )
  }

  const authorName = expense.author?.display_name ?? 'Ancien membre'

  return (
    <li className="py-3">
      <div className="flex items-center justify-between gap-3">
        <EnvelopeIcon icon={expense.category.icon} color={expense.category.color} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{expense.category.name}</p>
          <p className="text-sm text-muted">
            {showDay && `${formatDayWithWeekday(expense.spent_on)} · `}
            {authorName}
          </p>
          {expense.note && <p className="text-sm wrap-break-word">{expense.note}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className="font-title font-bold">{formatEuros(expense.amount_cents)}</p>
          {canChange && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="py-2 text-sm font-semibold text-brand"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
                className="py-2 text-sm font-semibold text-danger"
              >
                Supprimer
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Supprimer cette dépense ?"
          message={`${expense.category.name} · ${formatEuros(expense.amount_cents)}`}
          confirmLabel="Supprimer"
          onConfirm={deleteExpense}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  )
}
