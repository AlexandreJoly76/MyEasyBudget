import { useState } from 'react'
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
      <h2 className="mt-6 font-title text-2xl">Clôtures</h2>

      <ul className="mt-3 flex flex-col gap-2">
        {pastPeriods.map((period) => {
          const isClosed = closedPeriods.data.includes(period.start)
          const isSelected = period.start === selectedStart
          return (
            <li key={period.start}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedStart(period.start)}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 ${
                  isSelected ? 'border-brand bg-brand-soft' : 'border-line bg-surface'
                }`}
              >
                <span className="font-medium">
                  Du {formatShortDay(period.start)} au {formatShortDay(period.end)}
                </span>
                <span
                  className={`text-sm font-semibold ${isClosed ? 'text-brand' : 'text-warning'}`}
                >
                  {isClosed ? 'Clôturée' : 'À clôturer'}
                </span>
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
