import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { WalletIcon } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { MemberAvatar } from './MemberAvatar'

type Salary = {
  user_id: string
  amount_cents: number
  member: { display_name: string }
}

type SalaryCardProps = {
  householdId: string
  userId: string
  periodStart: string
  previousPeriodStart: string
}

export function SalaryCard({
  householdId,
  userId,
  periodStart,
  previousPeriodStart,
}: SalaryCardProps) {
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // Vrai quand on a demandé à taper un autre montant
  const [isTypingAmount, setIsTypingAmount] = useState(false)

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

  // Mon salaire de la période d'avant, pour me le proposer
  const previousSalary = useQuery({
    queryKey: ['previous-salary', userId, previousPeriodStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('salaries')
        .select('amount_cents')
        .eq('household_id', householdId)
        .eq('user_id', userId)
        .eq('period_start', previousPeriodStart)
        .maybeSingle()
        .overrideTypes<{ amount_cents: number }, { merge: false }>()
      if (error) throw error
      return data
    },
  })

  async function saveSalary(amountCents: number) {
    setLoading(true)
    setError('')

    const { error } = await supabase.from('salaries').upsert({
      household_id: householdId,
      user_id: userId,
      period_start: periodStart,
      amount_cents: amountCents,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setAmount('')
    setIsTypingAmount(false)
    await salaries.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['salary-reminder'] })
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    await saveSalary(eurosToCents(amount))
  }

  if (salaries.isPending) return null

  if (salaries.isError) {
    return (
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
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

  // Tant que je n'ai pas saisi mon salaire, on me propose celui de la période d'avant
  const proposedSalary = hasMySalary ? null : previousSalary.data

  // Le champ de saisie n'apparaît que lorsqu'il sert : pas encore de salaire ni de
  // proposition, ou bien on a demandé un autre montant
  const showForm = isTypingAmount || (!hasMySalary && !proposedSalary)

  return (
    <>
      <section className="mt-4 rounded-lg border border-line bg-surface px-4 pt-4 pb-1">
        <h2 className="text-[15px] text-muted">Revenu du foyer</h2>
        <p className="mt-0.5 mb-1.5 font-title text-4xl">{formatEuros(totalCents)}</p>

        <ul className="divide-y divide-line border-t border-line">
          {salaries.data.map((salary) => (
            <li key={salary.user_id} className="flex items-center gap-3 py-2.5">
              <MemberAvatar
                householdId={householdId}
                userId={salary.user_id}
                displayName={salary.member.display_name}
                sizeClasses="size-8 text-sm"
              />
              <span className="min-w-0 flex-1 truncate">
                {salary.member.display_name}
                {salary.user_id === userId && <span className="text-muted"> (toi)</span>}
              </span>
              <span className="font-title text-lg">
                {formatEuros(salary.amount_cents)}
              </span>
            </li>
          ))}
        </ul>

        {hasMySalary && !isTypingAmount && (
          <button
            type="button"
            onClick={() => setIsTypingAmount(true)}
            className="mb-2 py-2 text-sm font-semibold text-brand"
          >
            Modifier mon salaire
          </button>
        )}
      </section>

      {proposedSalary && !isTypingAmount && (
        <section className="mt-3.5 rounded-lg border-[1.5px] border-stamp bg-surface p-4">
          <div className="flex gap-3">
            <WalletIcon size={22} className="shrink-0 text-brand" />
            <div>
              <p className="font-semibold">Confirmer ton salaire</p>
              <p className="text-sm text-muted">
                La période dernière, tu as gagné{' '}
                {formatEuros(proposedSalary.amount_cents)}.
              </p>
            </div>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => saveSalary(proposedSalary.amount_cents)}
              className="h-12 rounded-lg bg-brand text-[15px] font-bold text-on-brand disabled:opacity-60"
            >
              {formatEuros(proposedSalary.amount_cents)}, c'est ça
            </button>
            <button
              type="button"
              onClick={() => setIsTypingAmount(true)}
              className="h-12 rounded-lg border border-line text-[15px] font-semibold"
            >
              Autre montant
            </button>
          </div>
        </section>
      )}

      {previousSalary.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de retrouver ton salaire précédent : {previousSalary.error.message}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-3.5 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-[15px] font-semibold text-muted">Mon salaire net</span>
            <input
              type="text"
              inputMode="decimal"
              required
              autoFocus={isTypingAmount}
              placeholder="2150"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-13 rounded-lg border border-line bg-background px-4 text-base"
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
            className="h-13 rounded-lg bg-brand font-bold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Patiente…' : 'Enregistrer mon salaire'}
          </button>
          {isTypingAmount && (
            <button
              type="button"
              onClick={() => setIsTypingAmount(false)}
              className="h-11 font-semibold text-muted"
            >
              Annuler
            </button>
          )}
        </form>
      )}

      {/* L'erreur du bouton « c'est ça », quand le formulaire est caché */}
      {error && !showForm && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </>
  )
}
