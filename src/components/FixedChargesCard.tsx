import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { PlusIcon } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { sumActiveFixedCharges } from '../lib/fixedCharges'
import { findBrand } from '../lib/brands'
import { BrandLogo } from './BrandLogo'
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
  // Vrai quand le formulaire « Nouvelle charge » est ouvert
  const [isCreating, setIsCreating] = useState(false)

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
    setIsCreating(false)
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
  // L'enseigne reconnue pendant la frappe : son logo s'affichera dans la liste
  const newChargeBrand = findBrand(name)
  const canSubmit = name.trim() !== '' && eurosToCents(amount) > 0 && !loading

  return (
    <section>
      <div className="mt-6 mb-1.5 flex items-baseline justify-between gap-3">
        <h2 className="font-title text-[22px]">Charges fixes</h2>
        <p className="text-muted">
          <span className="font-title text-lg text-ink">{formatEuros(totalCents)}</span>{' '}
          par mois
        </p>
      </div>

      {fixedCharges.data.length === 0 && (
        <p className="text-sm text-muted">Aucune charge fixe pour l'instant.</p>
      )}

      {fixedCharges.data.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface px-4">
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

            // Le gestionnaire touche la ligne pour modifier la charge ; un membre la consulte
            if (isManager) {
              return (
                <li key={fixedCharge.id}>
                  <button
                    type="button"
                    aria-label={`Modifier la charge ${fixedCharge.name}`}
                    onClick={() => setEditingId(fixedCharge.id)}
                    className="w-full text-left"
                  >
                    <FixedChargeRow fixedCharge={fixedCharge} />
                  </button>
                </li>
              )
            }
            return (
              <li key={fixedCharge.id}>
                <FixedChargeRow fixedCharge={fixedCharge} />
              </li>
            )
          })}
        </ul>
      )}

      {envelopes.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de charger les enveloppes : {envelopes.error.message}
        </p>
      )}

      {isManager && !isCreating && (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="mt-2.5 flex h-12.5 w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-brand font-bold text-brand"
        >
          <PlusIcon size={20} weight="bold" />
          Nouvelle charge
        </button>
      )}

      {isManager && isCreating && (
        <form
          onSubmit={handleSubmit}
          className="mt-2.5 flex flex-col gap-3 rounded-lg border border-line bg-surface p-5"
        >
          <h3 className="font-semibold">Nouvelle charge</h3>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Nom</span>
            <span className="flex items-center gap-2">
              <input
                type="text"
                required
                maxLength={30}
                placeholder="Loyer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-13 min-w-0 flex-1 rounded-lg border border-line bg-background px-4 text-base"
              />
              {newChargeBrand && <BrandLogo brand={newChargeBrand} />}
            </span>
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
              className="h-13 rounded-lg border border-line bg-background px-4 text-base"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Jour du prélèvement</span>
            <select
              value={debitDay}
              onChange={(e) => setDebitDay(Number(e.target.value))}
              className="h-13 rounded-lg border border-line bg-background px-4 text-base"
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
            {loading ? 'Patiente…' : 'Ajouter la charge'}
          </button>
          <button
            type="button"
            onClick={() => setIsCreating(false)}
            className="h-11 font-semibold text-muted"
          >
            Annuler
          </button>
        </form>
      )}
    </section>
  )
}

/** Une charge fixe de la liste : son logo ou sa case de calendrier, son nom et son montant */
function FixedChargeRow({ fixedCharge }: { fixedCharge: FixedCharge }) {
  const brand = findBrand(fixedCharge.name)

  let details = `le ${fixedCharge.debit_day} du mois`
  if (fixedCharge.category) {
    details = `${fixedCharge.category.name}, ${details}`
  }
  if (fixedCharge.is_paused) {
    details = 'En pause'
  }

  return (
    <div className="flex items-center gap-3 py-3">
      {/* Le jour reste écrit sous le nom : le logo peut remplacer la case de calendrier */}
      <span className={fixedCharge.is_paused ? 'opacity-50' : ''}>
        {brand ? (
          <BrandLogo brand={brand} />
        ) : (
          <DebitDayTile day={fixedCharge.debit_day} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{fixedCharge.name}</p>
        <p className="text-sm text-muted first-letter:uppercase">{details}</p>
      </div>
      <p
        className={`shrink-0 font-title text-lg ${
          fixedCharge.is_paused ? 'text-muted line-through' : ''
        }`}
      >
        {formatEuros(fixedCharge.amount_cents)}
      </p>
    </div>
  )
}

/** La petite page de calendrier : le jour du prélèvement sous une bande verte */
function DebitDayTile({ day }: { day: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 flex-col overflow-hidden rounded-[10px] border border-line"
    >
      <span className="h-3 bg-brand" />
      <span className="flex flex-1 items-center justify-center font-title text-lg">
        {day}
      </span>
    </span>
  )
}
