import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'

type Salary = {
  user_id: string
  amount_cents: number
  member: { display_name: string }
}

type SalaryCardProps = {
  householdId: string
  userId: string
  periodStart: string
}

export function SalaryCard({ householdId, userId, periodStart }: SalaryCardProps) {
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const salaries = useQuery({
    queryKey: ['salaries', householdId, periodStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('salaries')
        .select('user_id, amount_cents, member:profiles(display_name)')
        .eq('household_id', householdId)
        .eq('period_start', periodStart)
        .overrideTypes<Salary[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.from('salaries').upsert({
      household_id: householdId,
      user_id: userId,
      period_start: periodStart,
      amount_cents: eurosToCents(amount),
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setAmount('')
    await salaries.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
  }

  if (salaries.isPending) return null

  if (salaries.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les salaires : {salaries.error.message}
      </p>
    )
  }

  let totalCents = 0
  for (const salary of salaries.data) {
    totalCents += salary.amount_cents
  }

  const hasMySalary = salaries.data.some((salary) => salary.user_id === userId)
  const canSubmit = eurosToCents(amount) > 0 && !loading

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Revenu du foyer</h2>
      <p className="mt-1 font-title text-3xl font-bold">{formatEuros(totalCents)}</p>

      <ul className="mt-3 divide-y divide-line">
        {salaries.data.map((salary) => (
          <li key={salary.user_id} className="flex justify-between gap-3 py-3">
            <span>{salary.member.display_name}</span>
            <span className="font-bold">{formatEuros(salary.amount_cents)}</span>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">
            {hasMySalary ? 'Modifier mon salaire net' : 'Mon salaire net'}
          </span>
          <input
            type="text"
            inputMode="decimal"
            required
            placeholder="2150"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
        >
          {loading ? 'Patiente…' : 'Enregistrer mon salaire'}
        </button>
      </form>
    </section>
  )
}
