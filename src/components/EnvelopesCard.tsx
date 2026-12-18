import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useEnvelopes } from '../hooks/useEnvelopes'
import { formatEuros } from '../lib/money'
import { getEnvelopeStatus } from '../lib/envelope'
import { EnvelopeEditForm } from './EnvelopeEditForm'
import { NewEnvelopeForm } from './NewEnvelopeForm'
import { EnvelopeIcon } from './EnvelopeIcon'
import { getEnvelopeColorClasses } from '../lib/envelopeStyle'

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

  const envelopes = useEnvelopes(householdId, periodStart, periodEnd)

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

  // Le total de la période : tout ce qui a été dépensé, comparé aux budgets prévus
  let spentTotalCents = 0
  let budgetTotalCents = 0
  for (const envelope of envelopes.data) {
    spentTotalCents += envelope.spentCents
    if (envelope.budgetCents !== null) {
      budgetTotalCents += envelope.budgetCents
    }
  }

  return (
    <section className="mt-6">
      <h2 className="font-title text-2xl">Enveloppes</h2>

      {envelopes.data.length === 0 && (
        <p className="mt-3 text-sm text-muted">Aucune enveloppe pour l'instant.</p>
      )}

      {envelopes.data.length > 0 && (
        <div className="mt-3">
          <p className="text-sm text-muted">Dépensé sur la période</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-title text-4xl">{formatEuros(spentTotalCents)}</span>
            {budgetTotalCents > 0 && (
              <span className="text-muted">sur {formatEuros(budgetTotalCents)}</span>
            )}
          </p>
          {budgetTotalCents > 0 && (
            <Gauge spentCents={spentTotalCents} budgetCents={budgetTotalCents} />
          )}
        </div>
      )}

      {/* Deux enveloppes par ligne ; celle qu'on modifie prend toute la largeur */}
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {envelopes.data.map((envelope) => {
          if (envelope.id === editingId) {
            return (
              <li
                key={envelope.id}
                className="col-span-2 rounded-lg border border-line bg-surface p-4"
              >
                <EnvelopeEditForm
                  envelope={envelope}
                  onChanged={handleEnvelopesChanged}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            )
          }

          return (
            <li
              key={envelope.id}
              className="relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface px-3.5 pt-3.5 pb-3"
            >
              {/* Le rabat de l'enveloppe, dans sa couleur : un triangle découpé avec clip-path */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-12 [clip-path:polygon(0_0,100%_0,50%_100%)] ${getEnvelopeColorClasses(envelope.color)}`}
              />
              {/* Un cadre de la couleur de la carte détache l'icône du rabat */}
              <div className="relative mt-2 mb-3 self-center rounded-[14px] bg-surface p-1">
                <EnvelopeIcon icon={envelope.icon} color={envelope.color} />
              </div>

              <p className="font-semibold">{envelope.name}</p>
              <EnvelopeAmount
                spentCents={envelope.spentCents}
                budgetCents={envelope.budgetCents}
              />
              {envelope.budgetCents !== null && (
                <Gauge
                  spentCents={envelope.spentCents}
                  budgetCents={envelope.budgetCents}
                />
              )}

              {envelope.fixedCharges.map((fixedCharge) => (
                <p key={fixedCharge.id} className="mt-2 text-xs text-muted">
                  Charge fixe : {fixedCharge.name} ·{' '}
                  {formatEuros(fixedCharge.amount_cents)}
                </p>
              ))}

              {isManager && (
                <button
                  type="button"
                  onClick={() => setEditingId(envelope.id)}
                  className="mt-auto self-start pt-2 text-sm font-semibold text-brand"
                >
                  Modifier
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {isManager && (
        <div className="mt-6 rounded-lg border border-line bg-surface p-5">
          <NewEnvelopeForm householdId={householdId} onCreated={handleEnvelopesChanged} />
        </div>
      )}
    </section>
  )
}

type EnvelopeAmountProps = {
  spentCents: number
  budgetCents: number | null
}

/**
 * Le montant mis en avant sur la carte :
 * ce qui reste, ce qui dépasse, ou ce qui a été dépensé quand il n'y a pas de budget.
 */
function EnvelopeAmount({ spentCents, budgetCents }: EnvelopeAmountProps) {
  if (budgetCents === null) {
    return (
      <>
        <p className="mt-1 font-title text-2xl">{formatEuros(spentCents)}</p>
        <p className="text-sm text-muted">dépensés, sans budget</p>
      </>
    )
  }

  if (spentCents > budgetCents) {
    return (
      <>
        <p className="mt-1 font-title text-2xl text-danger">
          {formatEuros(spentCents - budgetCents)}
        </p>
        <p className="text-sm font-semibold text-danger">de dépassement</p>
      </>
    )
  }

  return (
    <>
      <p className="mt-1 font-title text-2xl">{formatEuros(budgetCents - spentCents)}</p>
      <p className="text-sm text-muted">restent sur {formatEuros(budgetCents)}</p>
    </>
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
