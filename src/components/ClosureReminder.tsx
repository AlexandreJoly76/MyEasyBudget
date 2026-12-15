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
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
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
    <Link
      to="/cloture"
      className="mt-4 flex min-h-14 flex-col justify-center rounded-2xl border border-warning bg-warning-soft px-4 py-3"
    >
      <span className="font-bold">{title}</span>
      <span className="text-sm">Fais le bilan et mets de côté ce qui reste</span>
    </Link>
  )
}
