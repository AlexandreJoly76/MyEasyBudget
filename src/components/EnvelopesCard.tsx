import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { getEnvelopeStatus } from '../lib/envelope'
import { EnvelopeEditForm } from './EnvelopeEditForm'
import { NewEnvelopeForm } from './NewEnvelopeForm'
import { EnvelopeIcon } from './EnvelopeIcon'

type Envelope = {
  id: string
  name: string
  budgetCents: number | null
  spentCents: number
  icon: string
  color: string
  /** Les charges fixes rattachées (et pas en pause), affichées sous l'enveloppe */
  fixedCharges: { id: string; name: string; amount_cents: number }[]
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
  // L'enveloppe en cours de modification ; null si aucune
  const [editingId, setEditingId] = useState<string | null>(null)

  const envelopes = useQuery({
    queryKey: ['envelopes', householdId, periodStart],
    queryFn: async (): Promise<Envelope[]> => {
      const [categories, expenses, fixedCharges] = await Promise.all([
        supabase
          .from('categories')
          .select('id, name, budget_cents, icon, color')
          .eq('household_id', householdId)
          .order('name'),
        supabase
          .from('expenses')
          .select('category_id, amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
        supabase
          .from('fixed_charges')
          .select('id, name, amount_cents, category_id')
          .eq('household_id', householdId)
          .eq('is_paused', false)
          .not('category_id', 'is', null)
          .order('debit_day'),
      ])

      if (categories.error) throw categories.error
      if (expenses.error) throw expenses.error
      if (fixedCharges.error) throw fixedCharges.error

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
          icon: category.icon,
          color: category.color,
          // Rangement seulement : ces charges ne comptent pas dans la jauge
          fixedCharges: fixedCharges.data.filter(
            (fixedCharge) => fixedCharge.category_id === category.id,
          ),
        }
      })
    },
  })

  // Après une création, une modification ou une suppression
  async function handleEnvelopesChanged() {
    setEditingId(null)
    await envelopes.refetch()
    // Les enveloppes servent aussi au formulaire de dépense, à la liste et au minimum économisable
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
    await queryClient.invalidateQueries({ queryKey: ['expenses'] })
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

  // Un membre n'a rien à voir tant que le gestionnaire n'a pas créé d'enveloppe
  if (envelopes.data.length === 0 && !isManager) return null

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Enveloppes</h2>

      {envelopes.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune enveloppe pour l'instant.</p>
      )}

      <ul className="mt-3 flex flex-col gap-4">
        {envelopes.data.map((envelope) => {
          if (envelope.id === editingId) {
            return (
              <li key={envelope.id}>
                <EnvelopeEditForm
                  envelope={envelope}
                  onChanged={handleEnvelopesChanged}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            )
          }

          return (
            <li key={envelope.id} className="flex gap-3">
              <EnvelopeIcon icon={envelope.icon} color={envelope.color} />
              <div className="min-w-0 flex-1">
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
                {envelope.fixedCharges.map((fixedCharge) => (
                  <p key={fixedCharge.id} className="mt-1 text-sm text-muted">
                    Charge fixe : {fixedCharge.name} ·{' '}
                    {formatEuros(fixedCharge.amount_cents)}
                  </p>
                ))}
                {isManager && (
                  <button
                    type="button"
                    onClick={() => setEditingId(envelope.id)}
                    className="py-2 text-sm font-semibold text-brand"
                  >
                    Modifier
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {isManager && (
        <NewEnvelopeForm householdId={householdId} onCreated={handleEnvelopesChanged} />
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
