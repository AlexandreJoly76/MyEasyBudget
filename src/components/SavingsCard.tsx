import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { computeSavings, sumCents } from '../lib/savings'
import { getDaysLeftLabel } from '../lib/period'

type SavingsCardProps = {
  householdId: string
  periodStart: string
  periodEnd: string
  /** Pour le tampon : les jours qui restent dans la période */
  daysLeft: number
}

export function SavingsCard({
  householdId,
  periodStart,
  periodEnd,
  daysLeft,
}: SavingsCardProps) {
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
          .select('category_id, amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
        supabase
          .from('categories')
          .select('id, budget_cents')
          .eq('household_id', householdId),
      ])

      if (salaries.error) throw salaries.error
      if (fixedCharges.error) throw fixedCharges.error
      if (expenses.error) throw expenses.error
      if (categories.error) throw categories.error

      return computeSavings({
        salaries: salaries.data.map((salary) => salary.amount_cents),
        fixedCharges: fixedCharges.data.map((fixedCharge) => fixedCharge.amount_cents),
        envelopes: categories.data.map((category) => {
          const envelopeExpenses = expenses.data.filter(
            (expense) => expense.category_id === category.id,
          )
          return {
            budgetCents: category.budget_cents,
            spentCents: sumCents(envelopeExpenses.map((expense) => expense.amount_cents)),
          }
        }),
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
    // La carte a la forme d'une enveloppe : un rabat en haut et un tampon de la poste
    <section className="relative mt-4 overflow-hidden rounded-lg bg-hero px-6 pt-6 pb-5 text-on-hero">
      {/* Le rabat : deux traits qui partent des coins et se rejoignent au milieu */}
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-28 w-full"
      >
        <path
          d="M0 0 50 32 100 0"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <PostmarkStamp daysLeft={daysLeft} />

      <p className="relative text-[15px] font-semibold text-hero-muted">
        Potentiellement économisable
      </p>
      <p className="relative mt-12 font-title text-5xl tracking-tight">
        {formatEuros(savings.data.afterEnvelopesCents)}
      </p>
      <p className="relative mt-1.5 text-sm text-hero-muted">
        si chaque enveloppe est respectée d'ici la fin
      </p>
      <p className="relative mt-5 flex items-center justify-between gap-3 border-t border-dashed border-on-hero/35 pt-3 text-sm text-hero-muted">
        Reste à ce jour
        <span className="shrink-0 font-title text-xl whitespace-nowrap text-on-hero">
          {formatEuros(savings.data.remainingCents)}
        </span>
      </p>
    </section>
  )
}

/** Le tampon de la poste, en haut à droite de l'enveloppe : il compte les jours restants */
function PostmarkStamp({ daysLeft }: { daysLeft: number }) {
  return (
    <div className="absolute top-4 right-4 -rotate-9 text-stamp">
      {/* Les ondulations à gauche du tampon, comme sur une lettre oblitérée */}
      <svg
        width="110"
        height="56"
        viewBox="0 0 110 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.7"
        aria-hidden="true"
        className="absolute top-4 right-full -mr-3"
      >
        <path d="M0 8c9-6 18 6 27 0s18 6 27 0 18 6 27 0 18 6 27 0" />
        <path d="M0 28c9-6 18 6 27 0s18 6 27 0 18 6 27 0 18 6 27 0" />
        <path d="M0 48c9-6 18 6 27 0s18 6 27 0 18 6 27 0 18 6 27 0" />
      </svg>
      {/* Deux cercles l'un dans l'autre, avec le nombre de jours au centre */}
      <p className="relative flex size-22 items-center justify-center rounded-full border-[2.5px] border-current">
        <span className="flex size-[74px] flex-col items-center justify-center rounded-full border border-current text-center leading-none">
          <span className="font-title text-[26px]">{daysLeft}</span>
          <span className="mt-1 max-w-14 text-[11px] leading-tight font-bold">
            {getDaysLeftLabel(daysLeft)}
          </span>
        </span>
      </p>
    </div>
  )
}
