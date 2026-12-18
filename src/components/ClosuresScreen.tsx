import { useState } from 'react'
import { CheckIcon } from '@phosphor-icons/react'
import { useClosedPeriods } from '../hooks/useClosedPeriods'
import { formatShortDay } from '../lib/day'
import type { PastPeriod } from '../lib/period'
import { PeriodClosure } from './PeriodClosure'

type ClosuresScreenProps = {
  householdId: string
  isManager: boolean
  pastPeriods: PastPeriod[]
}

/** L'écran /cloture : la liste des périodes terminées et le bilan de celle choisie */
export function ClosuresScreen({
  householdId,
  isManager,
  pastPeriods,
}: ClosuresScreenProps) {
  const closedPeriods = useClosedPeriods(householdId)
  // Sans choix, on affiche la plus récente
  const [selectedStart, setSelectedStart] = useState(pastPeriods[0]?.start ?? '')

  if (pastPeriods.length === 0) {
    return <p className="mt-6 text-muted">Aucune période terminée pour l'instant.</p>
  }

  if (closedPeriods.isPending) return null

  if (closedPeriods.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les clôtures : {closedPeriods.error.message}
      </p>
    )
  }

  const selectedPeriod = pastPeriods.find((period) => period.start === selectedStart)

  return (
    <>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {pastPeriods.map((period) => {
          const isClosed = closedPeriods.data.includes(period.start)
          const isSelected = period.start === selectedStart
          return (
            <li key={period.start}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedStart(period.start)}
                className={`flex min-h-15 w-full items-center gap-3 px-4 text-left ${
                  isSelected ? 'bg-brand-soft' : ''
                }`}
              >
                <span className="flex-1 font-semibold">
                  Du {formatShortDay(period.start)} au {formatShortDay(period.end)}
                </span>
                {isClosed ? (
                  <>
                    <span className="text-sm font-semibold text-muted">Clôturée</span>
                    <ClosedStamp />
                  </>
                ) : (
                  <span className="text-sm font-bold text-brand">À clôturer</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {selectedPeriod && (
        <PeriodClosure
          // key : changer de période repart d'un formulaire neuf
          key={selectedPeriod.start}
          householdId={householdId}
          isManager={isManager}
          periodStart={selectedPeriod.start}
          periodEnd={selectedPeriod.end}
        />
      )}
    </>
  )
}

/** Le petit tampon rond, penché, posé sur une période déjà clôturée */
function ClosedStamp() {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 -rotate-8 items-center justify-center rounded-full border-2 border-stamp text-stamp"
    >
      <span className="flex size-8.5 items-center justify-center rounded-full border border-stamp">
        <CheckIcon size={16} weight="bold" />
      </span>
    </span>
  )
}
