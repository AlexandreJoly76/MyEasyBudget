import { Link } from 'react-router'
import { useEnvelopes } from '../hooks/useEnvelopes'
import { formatEuros } from '../lib/money'
import { pickEnvelopesToWatch } from '../lib/envelope'
import { getEnvelopeColorClasses } from '../lib/envelopeStyle'
import { EnvelopeIcon } from './EnvelopeIcon'

type EnvelopesSummaryProps = {
  householdId: string
  periodStart: string
  periodEnd: string
}

/** Sur l'accueil : les 4 enveloppes les plus entamées, avec ce qui y reste */
export function EnvelopesSummary({
  householdId,
  periodStart,
  periodEnd,
}: EnvelopesSummaryProps) {
  const envelopes = useEnvelopes(householdId, periodStart, periodEnd)

  if (envelopes.isPending) return null

  if (envelopes.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les enveloppes : {envelopes.error.message}
      </p>
    )
  }

  const envelopesToWatch = pickEnvelopesToWatch(envelopes.data, 4)
  // Aucune enveloppe avec un budget : il n'y a rien à surveiller
  if (envelopesToWatch.length === 0) return null

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-title text-2xl">Enveloppes</h2>
        <Link to="/enveloppes" className="py-2 text-sm font-bold text-brand">
          Tout voir
        </Link>
      </div>

      <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface px-4">
        {envelopesToWatch.map((envelope) => {
          // Le filtre de pickEnvelopesToWatch garantit un budget
          const budgetCents = envelope.budgetCents ?? 0
          const remainingCents = budgetCents - envelope.spentCents
          const isOver = remainingCents < 0
          // Un budget de 0 € est épuisé d'office : jauge pleine
          let percent = 100
          if (budgetCents > 0) {
            percent = Math.min(100, Math.round((envelope.spentCents / budgetCents) * 100))
          }

          let remainingText = `Reste ${formatEuros(remainingCents)}`
          if (isOver) {
            remainingText = `Dépassée de ${formatEuros(-remainingCents)}`
          }

          return (
            <li key={envelope.id} className="flex items-center gap-3 py-3">
              <EnvelopeIcon icon={envelope.icon} color={envelope.color} size="small" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <span className="truncate font-semibold">{envelope.name}</span>
                  <span
                    className={`shrink-0 text-sm ${isOver ? 'font-semibold text-danger' : 'text-muted'}`}
                  >
                    {remainingText}
                  </span>
                </div>
                {/* La jauge prend la couleur de l'enveloppe : le fond en clair,
                    la partie dépensée en foncé (bg-current reprend la couleur du texte) */}
                <div
                  className={`mt-1.5 h-1.5 rounded-full ${getEnvelopeColorClasses(envelope.color)}`}
                >
                  <div
                    className={`h-1.5 rounded-full ${isOver ? 'bg-danger' : 'bg-current'}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
