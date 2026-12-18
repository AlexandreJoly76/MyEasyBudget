import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'

type MySalary = {
  period_start: string
  amount_cents: number
}

type SalaryReminderProps = {
  userId: string
  periodStart: string
  previousPeriodStart: string
}

/**
 * Rappel affiché sur l'accueil tant que je n'ai pas saisi mon salaire de la période.
 * Il mène à l'écran Foyer, où l'on confirme ou saisit le montant.
 */
export function SalaryReminder({
  userId,
  periodStart,
  previousPeriodStart,
}: SalaryReminderProps) {
  const mySalaries = useQuery({
    queryKey: ['salary-reminder', userId, periodStart],
    queryFn: async () => {
      // Mes salaires de cette période et de la précédente, en une seule lecture
      const { data, error } = await supabase
        .from('salaries')
        .select('period_start, amount_cents')
        .eq('user_id', userId)
        .in('period_start', [periodStart, previousPeriodStart])
        .overrideTypes<MySalary[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  if (mySalaries.isPending) return null

  if (mySalaries.isError) {
    return (
      <p role="alert" className="py-3 text-sm font-medium text-danger">
        Impossible de vérifier ton salaire : {mySalaries.error.message}
      </p>
    )
  }

  const currentSalary = mySalaries.data.find(
    (salary) => salary.period_start === periodStart,
  )
  if (currentSalary) return null

  const previousSalary = mySalaries.data.find(
    (salary) => salary.period_start === previousPeriodStart,
  )

  let hint = 'Saisis-le pour calculer ce qui reste'
  if (previousSalary) {
    hint = `${formatEuros(previousSalary.amount_cents)} proposé, comme la période dernière`
  }

  return (
    // Une ligne de la liste « À faire » de l'accueil
    <Link to="/foyer" className="flex min-h-15 items-center gap-3 py-3">
      {/* Un billet */}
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
        className="shrink-0 text-brand"
      >
        <rect x="2.5" y="6" width="19" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
      <span className="flex flex-1 flex-col">
        <span className="font-semibold">Confirmer ton salaire</span>
        <span className="text-sm text-muted">{hint}</span>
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
