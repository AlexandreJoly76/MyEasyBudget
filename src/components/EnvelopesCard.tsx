import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useEnvelopes, type Envelope } from '../hooks/useEnvelopes'
import { formatEuros } from '../lib/money'
import { getEnvelopeStatus } from '../lib/envelope'
import { EnvelopeEditForm } from './EnvelopeEditForm'
import { NewEnvelopeForm } from './NewEnvelopeForm'
import { EnvelopeGauge } from './EnvelopeGauge'
import { getEnvelopeColorClasses } from '../lib/envelopeStyle'
import { EnvelopeIconDrawing } from './EnvelopeIcon'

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
  // Vrai quand le formulaire « Nouvelle enveloppe » est ouvert
  const [isCreating, setIsCreating] = useState(false)

  const envelopes = useEnvelopes(householdId, periodStart, periodEnd)

  // Après une création, une modification ou une suppression
  async function handleEnvelopesChanged() {
    setEditingId(null)
    setIsCreating(false)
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
    <section className="mt-4">
      {envelopes.data.length === 0 && (
        <p className="text-sm text-muted">Aucune enveloppe pour l'instant.</p>
      )}

      {envelopes.data.length > 0 && (
        <div>
          <p className="text-[15px] text-muted">Dépensé sur la période</p>
          <p className="mt-1 mb-3 flex items-baseline gap-2">
            <span className="font-title text-[40px] leading-none">
              {formatEuros(spentTotalCents)}
            </span>
            {budgetTotalCents > 0 && (
              <span className="text-muted">sur {formatEuros(budgetTotalCents)}</span>
            )}
          </p>
          {budgetTotalCents > 0 && (
            <Gauge spentCents={spentTotalCents} budgetCents={budgetTotalCents} />
          )}
        </div>
      )}

      {/* Deux enveloppes par ligne ; un formulaire ouvert prend toute la largeur */}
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

          // Le gestionnaire touche la carte pour modifier l'enveloppe ; un membre la consulte
          if (isManager) {
            return (
              <li key={envelope.id}>
                <button
                  type="button"
                  aria-label={`Modifier l'enveloppe ${envelope.name}`}
                  onClick={() => setEditingId(envelope.id)}
                  className="size-full text-left"
                >
                  <EnvelopeTile envelope={envelope} />
                </button>
              </li>
            )
          }
          return (
            <li key={envelope.id}>
              <EnvelopeTile envelope={envelope} />
            </li>
          )
        })}

        {isManager && !isCreating && (
          <li>
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              className="flex size-full min-h-37.5 flex-col items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed border-brand font-bold text-brand"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Nouvelle enveloppe
            </button>
          </li>
        )}

        {isManager && isCreating && (
          <li className="col-span-2 rounded-lg border border-line bg-surface p-5">
            <NewEnvelopeForm
              householdId={householdId}
              onCreated={handleEnvelopesChanged}
            />
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="mt-3 h-12 w-full rounded-lg font-semibold text-muted"
            >
              Annuler
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}

/** Une enveloppe dessinée avec son rabat, dans sa couleur */
function EnvelopeTile({ envelope }: { envelope: Envelope }) {
  const colorClasses = getEnvelopeColorClasses(envelope.color)

  return (
    <div className="relative flex h-full min-h-37.5 flex-col gap-0.5 overflow-hidden rounded-lg border border-line bg-surface px-3.5 pt-3.5 pb-4">
      {/* Le rabat : un triangle découpé avec clip-path */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-11 [clip-path:polygon(0_0,100%_0,50%_100%)] ${colorClasses}`}
      />
      {/* L'icône dans un rond cerclé de la couleur de l'enveloppe :
          le rond extérieur fait le cercle, le rond intérieur reprend le fond de la carte */}
      <span
        aria-hidden="true"
        className={`relative mt-3.5 mb-2.5 self-center rounded-full p-0.5 ${colorClasses}`}
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-surface">
          <EnvelopeIconDrawing icon={envelope.icon} size={20} />
        </span>
      </span>

      <span className="font-semibold">{envelope.name}</span>
      <EnvelopeAmount envelope={envelope} />
    </div>
  )
}

/** Le montant mis en avant : ce qui reste, le dépassement, ou « Sans budget » */
function EnvelopeAmount({ envelope }: { envelope: Envelope }) {
  if (envelope.budgetCents === null) {
    // Sans budget, on rappelle plutôt les charges fixes rangées dans l'enveloppe
    const fixedChargesText = envelope.fixedCharges
      .map(
        (fixedCharge) => `${fixedCharge.name} ${formatEuros(fixedCharge.amount_cents)}`,
      )
      .join(', ')

    return (
      <>
        <span className="text-[13px] text-muted">Sans budget</span>
        {fixedChargesText && (
          <span className="text-[13px] text-muted">
            Charges fixes : {fixedChargesText}
          </span>
        )}
      </>
    )
  }

  const remainingCents = envelope.budgetCents - envelope.spentCents
  let amount = (
    <>
      <span className="font-title text-[22px]">{formatEuros(remainingCents)}</span>
      <span className="text-[13px] text-muted">
        restent sur {formatEuros(envelope.budgetCents)}
      </span>
    </>
  )
  if (remainingCents < 0) {
    amount = (
      <>
        <span className="font-title text-[22px] text-danger">
          {formatEuros(-remainingCents)}
        </span>
        <span className="text-[13px] font-bold text-danger">de dépassement</span>
      </>
    )
  }

  return (
    <>
      {amount}
      <div className="mt-2">
        <EnvelopeGauge
          spentCents={envelope.spentCents}
          budgetCents={envelope.budgetCents}
          color={envelope.color}
        />
      </div>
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
    <div className="h-2.5 rounded-full bg-line">
      <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${percent}%` }} />
    </div>
  )
}
