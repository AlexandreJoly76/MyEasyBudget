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
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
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
    <Link
      to="/foyer"
      className="mt-4 flex min-h-14 flex-col justify-center rounded-2xl border-[1.5px] border-dashed border-brand bg-surface px-4 py-3"
    >
      <span className="font-bold">Confirme ton salaire</span>
      <span className="text-sm text-muted">{hint}</span>
    </Link>
  )
}
