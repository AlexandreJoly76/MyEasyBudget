import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { ExpenseEditForm } from './ExpenseEditForm'
import { ConfirmDialog } from './ConfirmDialog'
import { BrandOrIcon } from './BrandOrIcon'
import { MemberAvatar } from './MemberAvatar'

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
}

/**
 * Une dépense de l'historique. Celui qui peut la changer la touche :
 * la ligne s'ouvre et montre les boutons Modifier et Supprimer.
 */
export function ExpenseRow({ householdId, expense, canChange }: ExpenseRowProps) {
  const queryClient = useQueryClient()
  // Vrai quand la ligne est ouverte et montre ses boutons
  const [isOpen, setIsOpen] = useState(false)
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
    setIsOpen(false)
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
      <li className="py-3">
        <ExpenseEditForm
          householdId={householdId}
          expense={expense}
          onSaved={handleEditSaved}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    )
  }

  // La note dit le mieux ce qu'était la dépense (« Lidl ») ; à défaut, l'enveloppe
  let title = expense.category.name
  if (expense.note) {
    title = expense.note
  }
  const authorName = expense.author?.display_name ?? 'Ancien membre'

  const summary = (
    <>
      <BrandOrIcon
        text={expense.note}
        icon={expense.category.icon}
        color={expense.category.color}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{title}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
          <span className="truncate">{expense.category.name}</span>
          <MemberAvatar
            householdId={householdId}
            userId={expense.created_by}
            displayName={authorName}
            sizeClasses="size-5 text-[11px]"
          />
          <span className="truncate">{authorName}</span>
        </span>
      </span>
      <span className="shrink-0 font-title text-lg">
        −{formatEuros(expense.amount_cents)}
      </span>
    </>
  )

  return (
    <li>
      {canChange ? (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center gap-3 py-3 text-left"
        >
          {summary}
        </button>
      ) : (
        <div className="flex items-center gap-3 py-3">{summary}</div>
      )}

      {isOpen && (
        // Décalé de la largeur de l'icône, pour s'aligner sous le texte
        <div className="flex gap-2 pb-3 pl-13">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-background text-sm font-bold text-brand"
          >
            <PencilSimpleIcon size={16} aria-hidden="true" />
            Modifier
          </button>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-background text-sm font-bold text-danger"
          >
            <TrashIcon size={16} aria-hidden="true" />
            Supprimer
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="pb-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Supprimer cette dépense ?"
          message={`${title} · ${formatEuros(expense.amount_cents)}`}
          confirmLabel="Supprimer"
          onConfirm={deleteExpense}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  )
}
