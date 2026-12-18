import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'
import { centsToEurosText, eurosToCents, formatEuros } from '../lib/money'
import { ConfirmDialog } from './ConfirmDialog'
import { EnvelopeSelect } from './EnvelopeSelect'

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

type FixedChargeEditFormProps = {
  fixedCharge: {
    id: string
    name: string
    amount_cents: number
    debit_day: number
    is_paused: boolean
    category_id: string | null
  }
  envelopes: { id: string; name: string }[]
  /** Appelée une fois la charge enregistrée ou supprimée */
  onChanged: () => Promise<void>
  onCancel: () => void
}

/** Le formulaire qui remplace une charge fixe de la liste pendant qu'on la modifie */
export function FixedChargeEditForm({
  fixedCharge,
  envelopes,
  onChanged,
  onCancel,
}: FixedChargeEditFormProps) {
  const [name, setName] = useState(fixedCharge.name)
  const [amount, setAmount] = useState(centsToEurosText(fixedCharge.amount_cents))
  const [debitDay, setDebitDay] = useState(fixedCharge.debit_day)
  const [envelopeId, setEnvelopeId] = useState(fixedCharge.category_id ?? '')
  const [isPaused, setIsPaused] = useState(fixedCharge.is_paused)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const amountCents = eurosToCents(amount)
  const canSubmit = name.trim() !== '' && amountCents > 0 && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    // '' dans la liste déroulante veut dire « aucune enveloppe » : null dans la base
    let categoryId: string | null = null
    if (envelopeId !== '') {
      categoryId = envelopeId
    }

    // .select('id') : si la RLS refuse, aucune ligne n'est modifiée et la liste est vide
    const { data, error } = await supabase
      .from('fixed_charges')
      .update({
        name: name.trim(),
        amount_cents: amountCents,
        debit_day: debitDay,
        category_id: categoryId,
        is_paused: isPaused,
      })
      .eq('id', fixedCharge.id)
      .select('id')

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    if (data.length === 0) {
      setError("La charge n'a pas pu être modifiée.")
      return
    }
    await onChanged()
  }

  async function deleteFixedCharge() {
    setIsConfirmingDelete(false)
    setError('')
    const { error } = await supabase
      .from('fixed_charges')
      .delete()
      .eq('id', fixedCharge.id)

    if (error) {
      setError(error.message)
      return
    }
    await onChanged()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 py-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Nom</span>
        <input
          type="text"
          required
          maxLength={30}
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

      <EnvelopeSelect envelopes={envelopes} value={envelopeId} onChange={setEnvelopeId} />

      <label className="flex items-start gap-3 rounded-2xl bg-background p-3">
        <input
          type="checkbox"
          checked={isPaused}
          onChange={(e) => setIsPaused(e.target.checked)}
          className="mt-1 size-5 accent-brand"
        />
        <span>
          <span className="block font-semibold">Mettre en pause</span>
          <span className="block text-sm text-muted">
            La charge reste dans la liste mais ne compte plus dans l'économisable.
          </span>
        </span>
      </label>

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

      <button
        type="button"
        onClick={() => setIsConfirmingDelete(true)}
        className="py-2 text-sm font-semibold text-danger"
      >
        Supprimer la charge
      </button>

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Supprimer cette charge ?"
          message={`${fixedCharge.name} · ${formatEuros(fixedCharge.amount_cents)}`}
          confirmLabel="Supprimer"
          onConfirm={deleteFixedCharge}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </form>
  )
}
