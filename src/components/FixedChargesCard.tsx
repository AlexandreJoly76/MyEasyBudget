import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { sumActiveFixedCharges } from '../lib/fixedCharges'
import { EnvelopeIcon } from './EnvelopeIcon'
import { EnvelopeSelect } from './EnvelopeSelect'
import { FixedChargeEditForm } from './FixedChargeEditForm'

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

type FixedCharge = {
  id: string
  name: string
  amount_cents: number
  debit_day: number
  is_paused: boolean
  category_id: string | null
  category: { name: string; icon: string; color: string } | null
}

type Envelope = {
  id: string
  name: string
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
  const [envelopeId, setEnvelopeId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // La charge en cours de modification ; null si aucune
  const [editingId, setEditingId] = useState<string | null>(null)

  const fixedCharges = useQuery({
    queryKey: ['fixed_charges', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fixed_charges')
        .select(
          'id, name, amount_cents, debit_day, is_paused, category_id, category:categories(name, icon, color)',
        )
        .eq('household_id', householdId)
        .order('debit_day')
        .overrideTypes<FixedCharge[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  // Les enveloppes, pour la liste déroulante « Enveloppe »
  const envelopes = useQuery({
    queryKey: ['categories', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .eq('household_id', householdId)
        .order('name')
        .overrideTypes<Envelope[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  // Après un ajout, une modification ou une suppression
  async function handleFixedChargesChanged() {
    setEditingId(null)
    await fixedCharges.refetch()
    // Les charges fixes comptent dans l'économisable, les clôtures et les enveloppes
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['closure'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    // '' dans la liste déroulante veut dire « aucune enveloppe » : null dans la base
    let categoryId: string | null = null
    if (envelopeId !== '') {
      categoryId = envelopeId
    }

    const { error } = await supabase.from('fixed_charges').insert({
      household_id: householdId,
      name: name.trim(),
      amount_cents: eurosToCents(amount),
      debit_day: debitDay,
      category_id: categoryId,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setName('')
    setAmount('')
    setEnvelopeId('')
    await handleFixedChargesChanged()
  }

  if (fixedCharges.isPending) return null

  if (fixedCharges.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les charges fixes : {fixedCharges.error.message}
      </p>
    )
  }

  const totalCents = sumActiveFixedCharges(fixedCharges.data)
  const envelopeList = envelopes.data ?? []
  const canSubmit = name.trim() !== '' && eurosToCents(amount) > 0 && !loading

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Charges fixes</h2>
      <p className="mt-1 font-title text-3xl font-bold">{formatEuros(totalCents)}</p>

      {fixedCharges.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune charge fixe pour l'instant.</p>
      )}

      <ul className="mt-3 divide-y divide-line">
        {fixedCharges.data.map((fixedCharge) => {
          if (fixedCharge.id === editingId) {
            return (
              <li key={fixedCharge.id}>
                <FixedChargeEditForm
                  fixedCharge={fixedCharge}
                  envelopes={envelopeList}
                  onChanged={handleFixedChargesChanged}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            )
          }

          return (
            <li key={fixedCharge.id}>
              <FixedChargeRow fixedCharge={fixedCharge} />
              {isManager && (
                <button
                  type="button"
                  onClick={() => setEditingId(fixedCharge.id)}
                  className="-mt-2 pb-2 text-sm font-semibold text-brand"
                >
                  Modifier
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {envelopes.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de charger les enveloppes : {envelopes.error.message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isManager && (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
          <h3 className="font-semibold">Nouvelle charge</h3>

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

          <EnvelopeSelect
            envelopes={envelopeList}
            value={envelopeId}
            onChange={setEnvelopeId}
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Patiente…' : 'Ajouter la charge'}
          </button>
        </form>
      )}
    </section>
  )
}

/** Une charge fixe de la liste : icône de son enveloppe, nom, jour et montant */
function FixedChargeRow({ fixedCharge }: { fixedCharge: FixedCharge }) {
  // Sans enveloppe, on affiche l'icône « Divers » grise
  let icon = 'package'
  let color = 'gray'
  let details = `Le ${fixedCharge.debit_day} du mois`
  if (fixedCharge.category) {
    icon = fixedCharge.category.icon
    color = fixedCharge.category.color
    details = `${details} · ${fixedCharge.category.name}`
  }

  return (
    <div
      className={`flex items-center gap-3 py-3 ${fixedCharge.is_paused ? 'opacity-60' : ''}`}
    >
      <EnvelopeIcon icon={icon} color={color} />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{fixedCharge.name}</p>
        <p className="text-sm text-muted">{details}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className={`font-bold ${fixedCharge.is_paused ? 'line-through' : ''}`}>
          {formatEuros(fixedCharge.amount_cents)}
        </p>
        {fixedCharge.is_paused && (
          <p className="text-xs font-semibold text-muted">En pause</p>
        )}
      </div>
    </div>
  )
}
