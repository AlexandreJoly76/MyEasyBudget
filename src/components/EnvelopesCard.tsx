import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { getEnvelopeStatus } from '../lib/envelope'

type Envelope = {
  id: string
  name: string
  budgetCents: number | null
  spentCents: number
}

type EnvelopesCardProps = {
  householdId: string
  periodStart: string
  periodEnd: string
  isManager: boolean
}

export function EnvelopesCard({
  householdId,
  periodStart,
  periodEnd,
  isManager,
}: EnvelopesCardProps) {
  const queryClient = useQueryClient()
  const [categoryId, setCategoryId] = useState('')
  const [budget, setBudget] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const envelopes = useQuery({
    queryKey: ['envelopes', householdId, periodStart],
    queryFn: async (): Promise<Envelope[]> => {
      const [categories, expenses] = await Promise.all([
        supabase
          .from('categories')
          .select('id, name, budget_cents')
          .eq('household_id', householdId)
          .order('name'),
        supabase
          .from('expenses')
          .select('category_id, amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
      ])

      if (categories.error) throw categories.error
      if (expenses.error) throw expenses.error

      return categories.data.map((category) => {
        let spentCents = 0
        for (const expense of expenses.data) {
          if (expense.category_id === category.id) {
            spentCents += expense.amount_cents
          }
        }
        return {
          id: category.id,
          name: category.name,
          budgetCents: category.budget_cents,
          spentCents,
        }
      })
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase
      .from('categories')
      .update({ budget_cents: eurosToCents(budget) })
      .eq('id', categoryId)

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setBudget('')
    await envelopes.refetch()
    // Le minimum économisable dépend des budgets
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
  }

  if (envelopes.isPending) return null

  if (envelopes.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les enveloppes : {envelopes.error.message}
      </p>
    )
  }

  // Sans enveloppe, ExpenseForm propose déjà de les créer
  if (envelopes.data.length === 0) return null

  const canSubmit = categoryId !== '' && eurosToCents(budget) > 0 && !loading

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Enveloppes</h2>

      <ul className="mt-3 flex flex-col gap-4">
        {envelopes.data.map((envelope) => (
          <li key={envelope.id}>
            <div className="flex justify-between gap-3">
              <span className="font-medium">{envelope.name}</span>
              <span className="text-sm text-muted">
                {formatEuros(envelope.spentCents)}
                {envelope.budgetCents !== null &&
                  ` / ${formatEuros(envelope.budgetCents)}`}
              </span>
            </div>
            {envelope.budgetCents === null ? (
              <p className="text-sm text-muted">Pas de budget</p>
            ) : (
              <Gauge
                spentCents={envelope.spentCents}
                budgetCents={envelope.budgetCents}
              />
            )}
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isManager && (
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Enveloppe</span>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
            >
              <option value="">Choisis une enveloppe</option>
              {envelopes.data.map((envelope) => (
                <option key={envelope.id} value={envelope.id}>
                  {envelope.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Budget par période</span>
            <input
              type="text"
              inputMode="decimal"
              required
              placeholder="400"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
            />
          </label>

          <button
            type="submit"
            disabled={!canSubmit}
            className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Patiente…' : 'Enregistrer le budget'}
          </button>
        </form>
      )}
    </section>
  )
}

/** Barre de progression : verte, orange à 75 %, rouge au-delà du budget */
function Gauge({ spentCents, budgetCents }: { spentCents: number; budgetCents: number }) {
  const status = getEnvelopeStatus(spentCents, budgetCents)
  const percent = Math.min(100, Math.round((spentCents / budgetCents) * 100))

  let color = 'bg-brand'
  if (status === 'warning') {
    color = 'bg-warning'
  } else if (status === 'over') {
    color = 'bg-danger'
  }

  return (
    <div className="mt-2 h-2 rounded-full bg-line">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${percent}%` }} />
    </div>
  )
}
