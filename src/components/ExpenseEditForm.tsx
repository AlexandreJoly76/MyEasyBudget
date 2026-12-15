import { useState, type SubmitEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { centsToEurosText, eurosToCents } from '../lib/money'
import { toLocalIsoDay } from '../lib/day'

export type EditableExpense = {
  id: string
  category_id: string
  amount_cents: number
  note: string | null
  spent_on: string
}

type ExpenseEditFormProps = {
  householdId: string
  expense: EditableExpense
  /** Appelée une fois la dépense enregistrée */
  onSaved: () => Promise<void>
  onCancel: () => void
}

/** Le formulaire qui remplace une ligne de la liste pendant qu'on la modifie */
export function ExpenseEditForm({
  householdId,
  expense,
  onSaved,
  onCancel,
}: ExpenseEditFormProps) {
  const [amount, setAmount] = useState(centsToEurosText(expense.amount_cents))
  const [categoryId, setCategoryId] = useState(expense.category_id)
  const [spentOn, setSpentOn] = useState(expense.spent_on)
  const [note, setNote] = useState(expense.note ?? '')
  const [today] = useState(() => toLocalIsoDay(new Date()))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Même clé que dans ExpenseForm : les enveloppes déjà chargées sont réutilisées
  const categories = useQuery({
    queryKey: ['categories', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .eq('household_id', householdId)
        .order('name')
      if (error) throw error
      return data
    },
  })

  const amountCents = eurosToCents(amount)
  const canSubmit = amountCents > 0 && spentOn !== '' && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('expenses')
      .update({
        category_id: categoryId,
        amount_cents: amountCents,
        note: note.trim() || null,
        spent_on: spentOn,
      })
      .eq('id', expense.id)
      .select('id')

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    // La RLS ne renvoie pas d'erreur quand elle bloque une modification : 0 ligne touchée
    if (data.length === 0) {
      setError('Tu ne peux pas modifier cette dépense.')
      return
    }
    await onSaved()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 py-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Montant en euros</span>
        <input
          type="text"
          inputMode="decimal"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Enveloppe</span>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        >
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Date</span>
        <input
          type="date"
          required
          max={today}
          value={spentOn}
          onChange={(e) => setSpentOn(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <input
        type="text"
        aria-label="Note"
        maxLength={100}
        placeholder="Note (facultatif)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
      />

      {categories.isError && (
        <p role="alert" className="text-sm font-medium text-danger">
          Impossible de charger les enveloppes : {categories.error.message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-2xl border border-line bg-background font-semibold"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={!canSubmit}
          className="h-12 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
        >
          {loading ? 'Patiente…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}
