import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatAmount, formatEuros } from '../lib/money'
import { computeSavings } from '../lib/savings'

type SavingsCardProps = {
  householdId: string
  periodStart: string
  periodEnd: string
}

export function SavingsCard({ householdId, periodStart, periodEnd }: SavingsCardProps) {
  const savings = useQuery({
    queryKey: ['savings', householdId, periodStart],
    queryFn: async () => {
      // Les quatre lectures sont indépendantes : on les lance en même temps
      const [salaries, fixedCharges, expenses, categories] = await Promise.all([
        supabase
          .from('salaries')
          .select('amount_cents')
          .eq('household_id', householdId)
          .eq('period_start', periodStart),
        supabase
          .from('fixed_charges')
          .select('amount_cents')
          .eq('household_id', householdId)
          // Une charge en pause ne compte pas
          .eq('is_paused', false),
        supabase
          .from('expenses')
          .select('amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
        supabase
          .from('categories')
          .select('budget_cents')
          .eq('household_id', householdId),
      ])

      if (salaries.error) throw salaries.error
      if (fixedCharges.error) throw fixedCharges.error
      if (expenses.error) throw expenses.error
      if (categories.error) throw categories.error

      return computeSavings({
        salaries: salaries.data.map((salary) => salary.amount_cents),
        fixedCharges: fixedCharges.data.map((fixedCharge) => fixedCharge.amount_cents),
        expenses: expenses.data.map((expense) => expense.amount_cents),
        budgets: categories.data.map((category) => category.budget_cents),
      })
    },
  })

  if (savings.isPending) return null

  if (savings.isError) {
    return (
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
        Impossible de calculer ce qui reste : {savings.error.message}
      </p>
    )
  }

  return (
    <section className="mt-4 rounded-[28px] bg-hero p-6 text-on-hero">
      <p className="text-[15px] font-semibold text-hero-muted">
        Potentiellement économisable
      </p>
      <p className="mt-4 flex items-baseline gap-2 font-title">
        <span className="text-5xl font-bold tracking-tight">
          {formatAmount(savings.data.remainingCents)}
        </span>
        <span className="text-3xl font-semibold text-hero-muted">€</span>
      </p>
      <div className="my-4 h-px bg-on-hero/20" />
      <p className="flex items-center justify-between gap-3 text-sm text-hero-muted">
        Minimum si chaque enveloppe est respectée
        <span className="shrink-0 font-title text-xl font-bold whitespace-nowrap text-on-hero">
          {formatEuros(savings.data.minimumCents)}
        </span>
      </p>
    </section>
  )
}
