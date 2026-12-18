import { Link } from 'react-router'
import { useClosedPeriods } from '../hooks/useClosedPeriods'
import { formatShortDay } from '../lib/day'
import type { PastPeriod } from '../lib/period'

type ClosureReminderProps = {
  householdId: string
  pastPeriods: PastPeriod[]
}

/** Rappel affiché au gestionnaire tant qu'une période terminée n'est pas clôturée */
export function ClosureReminder({ householdId, pastPeriods }: ClosureReminderProps) {
  const closedPeriods = useClosedPeriods(householdId)

  if (closedPeriods.isPending) return null

  if (closedPeriods.isError) {
    return (
      <p role="alert" className="py-3 text-sm font-medium text-danger">
        Impossible de vérifier les clôtures : {closedPeriods.error.message}
      </p>
    )
  }

  const unclosedPeriods = pastPeriods.filter(
    (period) => !closedPeriods.data.includes(period.start),
  )
  if (unclosedPeriods.length === 0) return null

  let title = `${unclosedPeriods.length} périodes ne sont pas clôturées`
  if (unclosedPeriods.length === 1) {
    const period = unclosedPeriods[0]
    title = `Du ${formatShortDay(period.start)} au ${formatShortDay(period.end)} : pas encore clôturée`
  }

  return (
    // Une ligne de la liste « À faire » de l'accueil
    <Link to="/cloture" className="flex min-h-15 items-center gap-3 py-3">
      {/* Une horloge */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-warning"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <span className="flex flex-1 flex-col">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-muted">
          Fais le bilan et mets de côté ce qui reste
        </span>
      </span>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-muted"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  )
}
