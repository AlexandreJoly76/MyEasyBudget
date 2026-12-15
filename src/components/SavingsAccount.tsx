import { useState, type SubmitEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatAmount, formatEuros } from '../lib/money'
import { sumCents } from '../lib/savings'
import { formatShortDay } from '../lib/day'
import { ConfirmDialog } from './ConfirmDialog'
import {
  buildSavingsHistory,
  type ClosureSaving,
  type Withdrawal,
} from '../lib/savingsAccount'

type SavingsAccountProps = {
  householdId: string
  isManager: boolean
}

/** L'épargne du foyer : le total, l'historique, et les retraits du gestionnaire */
export function SavingsAccount({ householdId, isManager }: SavingsAccountProps) {
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // Le retrait dont on demande la confirmation de suppression ; null si aucun
  const [withdrawalToDelete, setWithdrawalToDelete] = useState<Withdrawal | null>(null)

  const savings = useQuery({
    queryKey: ['savings-account', householdId],
    queryFn: async () => {
      const [closures, withdrawals] = await Promise.all([
        supabase
          .from('period_closures')
          .select('period_start, saved_cents')
          .eq('household_id', householdId)
          .overrideTypes<ClosureSaving[], { merge: false }>(),
        supabase
          .from('savings_withdrawals')
          .select('id, label, amount_cents, withdrawn_on')
          .eq('household_id', householdId)
          .overrideTypes<Withdrawal[], { merge: false }>(),
      ])
      if (closures.error) throw closures.error
      if (withdrawals.error) throw withdrawals.error

      return buildSavingsHistory(closures.data, withdrawals.data)
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.from('savings_withdrawals').insert({
      household_id: householdId,
      label: label.trim(),
      amount_cents: eurosToCents(amount),
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setLabel('')
    setAmount('')
    await savings.refetch()
  }

  async function deleteWithdrawal(withdrawal: Withdrawal) {
    setWithdrawalToDelete(null)
    setError('')
    const { error } = await supabase
      .from('savings_withdrawals')
      .delete()
      .eq('id', withdrawal.id)

    if (error) {
      setError(error.message)
      return
    }
    await savings.refetch()
  }

  if (savings.isPending) return null

  if (savings.isError) {
    return (
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
        Impossible de charger l'épargne : {savings.error.message}
      </p>
    )
  }

  const history = savings.data
  const balanceCents = sumCents(history.map((movement) => movement.amountCents))

  const amountCents = eurosToCents(amount)
  const isOverBalance = amountCents > balanceCents
  const canSubmit = label.trim() !== '' && amountCents > 0 && !isOverBalance && !loading

  return (
    <>
      <section className="mt-4 rounded-[28px] bg-hero p-6 text-on-hero">
        <p className="text-[15px] font-semibold text-hero-muted">Épargne du foyer</p>
        <p className="mt-4 flex items-baseline gap-2 font-title">
          <span className="text-5xl font-bold tracking-tight">
            {formatAmount(balanceCents)}
          </span>
          <span className="text-3xl font-semibold text-hero-muted">€</span>
        </p>
      </section>

      <Link
        to="/cloture"
        className="mt-4 flex min-h-14 flex-col justify-center rounded-2xl border border-line bg-surface px-4 py-3"
      >
        <span className="font-bold">Clôturer ou modifier une période ›</span>
        <span className="text-sm text-muted">
          Change les chiffres ou le montant épargné d'une période terminée
        </span>
      </Link>

      <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-semibold">Historique</h2>

        {history.length === 0 && (
          <p className="mt-3 text-sm text-muted">
            Rien pour l'instant : l'épargne se remplit à chaque clôture de période.
          </p>
        )}

        <ul className="mt-3 divide-y divide-line">
          {history.map((movement) => {
            const withdrawal = movement.withdrawal
            const isDeposit = movement.amountCents > 0

            return (
              <li
                key={movement.key}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">
                    {withdrawal ? withdrawal.label : 'Clôture de période'}
                  </p>
                  <p className="text-sm text-muted">
                    {withdrawal ? 'Retrait du ' : 'Période du '}
                    {formatShortDay(movement.day)}
                  </p>
                </div>

                <div className="text-right">
                  <p className={`font-bold ${isDeposit ? 'text-brand' : 'text-danger'}`}>
                    {isDeposit && '+'}
                    {formatEuros(movement.amountCents)}
                  </p>
                  {isManager && withdrawal && (
                    <button
                      type="button"
                      onClick={() => setWithdrawalToDelete(withdrawal)}
                      className="py-2 text-sm font-semibold text-danger"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </section>

      {isManager && (
        <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-semibold">Retirer de l'épargne</h2>
          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Pour quoi ?</span>
              <input
                type="text"
                required
                maxLength={40}
                placeholder="Réparation voiture"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Montant</span>
              <input
                type="text"
                inputMode="decimal"
                required
                placeholder="300"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
              />
            </label>

            {isOverBalance && (
              <p className="text-sm text-danger">
                C'est plus que l'épargne du foyer ({formatEuros(balanceCents)}).
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
            >
              {loading ? 'Patiente…' : 'Retirer'}
            </button>
          </form>
        </section>
      )}

      {withdrawalToDelete && (
        <ConfirmDialog
          title="Supprimer ce retrait ?"
          message={`${withdrawalToDelete.label} · ${formatEuros(withdrawalToDelete.amount_cents)}. Le montant reviendra dans l'épargne.`}
          confirmLabel="Supprimer"
          onConfirm={() => deleteWithdrawal(withdrawalToDelete)}
          onCancel={() => setWithdrawalToDelete(null)}
        />
      )}
    </>
  )
}
