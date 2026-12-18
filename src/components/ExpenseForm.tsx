import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { toLocalIsoDay } from '../lib/day'
import { EnvelopeIcon } from './EnvelopeIcon'

// Les enveloppes proposées au gestionnaire, avec leur icône et leur couleur
const DEFAULT_CATEGORIES = [
  { name: 'Courses', icon: 'shopping-cart', color: 'amber' },
  { name: 'Transport', icon: 'car', color: 'blue' },
  { name: 'Santé', icon: 'heartbeat', color: 'pink' },
  { name: 'Loisirs', icon: 'popcorn', color: 'violet' },
  { name: 'Maison', icon: 'house', color: 'green' },
  { name: 'Divers', icon: 'package', color: 'gray' },
]

type ExpenseFormProps = {
  householdId: string
  isManager: boolean
}

export function ExpenseForm({ householdId, isManager }: ExpenseFormProps) {
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [note, setNote] = useState('')
  const [today] = useState(() => toLocalIsoDay(new Date()))
  const [spentOn, setSpentOn] = useState(today)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const categories = useQuery({
    // 'icons' à la fin : d'autres écrans lisent ['categories', householdId]
    // sans les colonnes icon et color, il ne faut pas mélanger les deux
    queryKey: ['categories', householdId, 'icons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, icon, color')
        .eq('household_id', householdId)
        .order('name')
      if (error) throw error
      return data
    },
  })

  const amountCents = eurosToCents(amount)
  const canSubmit = amountCents > 0 && categoryId !== '' && spentOn !== '' && !loading

  async function addDefaultCategories() {
    setError('')

    const { error } = await supabase.from('categories').insert(
      DEFAULT_CATEGORIES.map((category) => ({
        ...category,
        household_id: householdId,
      })),
    )

    if (error) {
      setError(error.message)
      return
    }
    await categories.refetch()
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const { error } = await supabase.from('expenses').insert({
      household_id: householdId,
      category_id: categoryId,
      amount_cents: amountCents,
      note: note.trim() || null,
      spent_on: spentOn,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setSuccess(`Dépense de ${formatEuros(amountCents)} ajoutée.`)
    setAmount('')
    setNote('')
    await queryClient.invalidateQueries({ queryKey: ['expenses'] })
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  if (categories.isPending) return null

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5"
    >
      <h2 className="font-semibold">Nouvelle dépense</h2>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Montant en euros</span>
        <input
          type="text"
          inputMode="decimal"
          required
          placeholder="24,50"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="h-15 rounded-[14px] border border-line bg-background text-center font-title text-3xl font-bold"
        />
      </label>

      {categories.data?.length === 0 && !isManager && (
        <p className="text-sm text-muted">
          Le gestionnaire n'a pas encore créé les enveloppes du foyer.
        </p>
      )}

      {categories.data?.length === 0 && isManager && (
        <button
          type="button"
          onClick={addDefaultCategories}
          className="h-13 rounded-2xl border-2 border-brand font-bold text-brand"
        >
          Ajouter les enveloppes proposées
        </button>
      )}

      <div className="grid grid-cols-3 gap-2">
        {categories.data?.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={category.id === categoryId}
            onClick={() => setCategoryId(category.id)}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1 py-2.5 text-sm font-semibold ${
              category.id === categoryId
                ? 'border-brand bg-brand-soft'
                : 'border-line bg-background'
            }`}
          >
            <EnvelopeIcon icon={category.icon} color={category.color} size="small" />
            <span className="max-w-full truncate">{category.name}</span>
          </button>
        ))}
      </div>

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
      {success && (
        <p role="status" className="text-sm font-medium text-brand">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-15 rounded-[20px] bg-brand text-lg font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Ajouter la dépense'}
      </button>
    </form>
  )
}
