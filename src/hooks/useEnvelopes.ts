import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export type Envelope = {
  id: string
  name: string
  budgetCents: number | null
  spentCents: number
  icon: string
  color: string
  /** Les charges fixes rattachées (et pas en pause), affichées sous l'enveloppe */
  fixedCharges: { id: string; name: string; amount_cents: number }[]
}

/**
 * Les enveloppes du foyer avec ce qui a été dépensé dans chacune sur la période.
 * Sert à l'écran Enveloppes et au résumé de l'accueil : même clé, donc un seul chargement.
 */
export function useEnvelopes(
  householdId: string,
  periodStart: string,
  periodEnd: string,
) {
  return useQuery({
    queryKey: ['envelopes', householdId, periodStart],
    queryFn: async (): Promise<Envelope[]> => {
      const [categories, expenses, fixedCharges] = await Promise.all([
        supabase
          .from('categories')
          .select('id, name, budget_cents, icon, color')
          .eq('household_id', householdId)
          .order('name'),
        supabase
          .from('expenses')
          .select('category_id, amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
        supabase
          .from('fixed_charges')
          .select('id, name, amount_cents, category_id')
          .eq('household_id', householdId)
          .eq('is_paused', false)
          .not('category_id', 'is', null)
          .order('debit_day'),
      ])

      if (categories.error) throw categories.error
      if (expenses.error) throw expenses.error
      if (fixedCharges.error) throw fixedCharges.error

      return categories.data.map((category) => {
        let spentCents = 0
        for (const expense of expenses.data) {
          if (expense.category_id === category.id) {
            spentCents += expense.amount_cents
          }
        }
        return {
          id: category.id,
          name: category.name,
          budgetCents: category.budget_cents,
          spentCents,
          icon: category.icon,
          color: category.color,
          // Rangement seulement : ces charges ne comptent pas dans la jauge
          fixedCharges: fixedCharges.data.filter(
            (fixedCharge) => fixedCharge.category_id === category.id,
          ),
        }
      })
    },
  })
}
