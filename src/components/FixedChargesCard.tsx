import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { ConfirmDialog } from './ConfirmDialog'

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

type FixedCharge = {
  id: string
  name: string
  amount_cents: number
  debit_day: number
}

type FixedChargesCardProps = {
  householdId: string
  isManager: boolean
}

export function FixedChargesCard({ householdId, isManager }: FixedChargesCardProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [debitDay, setDebitDay] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // La charge dont on demande la confirmation de suppression ; null si aucune
  const [chargeToDelete, setChargeToDelete] = useState<FixedCharge | null>(null)

  const fixedCharges = useQuery({
    queryKey: ['fixed_charges', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fixed_charges')
        .select('id, name, amount_cents, debit_day')
        .eq('household_id', householdId)
        .order('debit_day')
        .overrideTypes<FixedCharge[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.from('fixed_charges').insert({
      household_id: householdId,
      name: name.trim(),
      amount_cents: eurosToCents(amount),
      debit_day: debitDay,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setName('')
    setAmount('')
    await fixedCharges.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
  }

  async function deleteFixedCharge(fixedCharge: FixedCharge) {
    setChargeToDelete(null)
    setError('')
    const { error } = await supabase
      .from('fixed_charges')
      .delete()
      .eq('id', fixedCharge.id)

    if (error) {
      setError(error.message)
      return
    }
    await fixedCharges.refetch()
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
  }

  if (fixedCharges.isPending) return null

  if (fixedCharges.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les charges fixes : {fixedCharges.error.message}
      </p>
    )
  }

  let totalCents = 0
  for (const fixedCharge of fixedCharges.data) {
    totalCents += fixedCharge.amount_cents
  }

  const canSubmit = name.trim() !== '' && eurosToCents(amount) > 0 && !loading

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Charges fixes</h2>
      <p className="mt-1 font-title text-3xl font-bold">{formatEuros(totalCents)}</p>

      {fixedCharges.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune charge fixe pour l'instant.</p>
      )}

      <ul className="mt-3 divide-y divide-line">
        {fixedCharges.data.map((fixedCharge) => (
          <li
            key={fixedCharge.id}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div>
              <p className="font-medium">{fixedCharge.name}</p>
              <p className="text-sm text-muted">Le {fixedCharge.debit_day} du mois</p>
            </div>
            <div className="text-right">
              <p className="font-bold">{formatEuros(fixedCharge.amount_cents)}</p>
              {isManager && (
                <button
                  type="button"
                  onClick={() => setChargeToDelete(fixedCharge)}
                  className="py-2 text-sm font-semibold text-danger"
                >
                  Supprimer
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isManager && (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Nom</span>
            <input
              type="text"
              required
              maxLength={30}
              placeholder="Loyer"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Montant</span>
            <input
              type="text"
              inputMode="decimal"
              required
              placeholder="850"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Jour du prélèvement</span>
            <select
              value={debitDay}
              onChange={(e) => setDebitDay(Number(e.target.value))}
              className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
            >
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  Le {day} du mois
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={!canSubmit}
            className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Patiente…' : 'Ajouter la charge'}
          </button>
        </form>
      )}

      {chargeToDelete && (
        <ConfirmDialog
          title="Supprimer cette charge ?"
          message={`${chargeToDelete.name} · ${formatEuros(chargeToDelete.amount_cents)}`}
          confirmLabel="Supprimer"
          onConfirm={() => deleteFixedCharge(chargeToDelete)}
          onCancel={() => setChargeToDelete(null)}
        />
      )}
    </section>
  )
}
