import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

/** Les débuts des périodes déjà clôturées du foyer, ex. ["2026-11-05"] */
export function useClosedPeriods(householdId: string) {
  return useQuery({
    queryKey: ['closed-periods', householdId],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase
        .from('period_closures')
        .select('period_start')
        .eq('household_id', householdId)
      if (error) throw error
      return data.map((closure) => closure.period_start)
    },
  })
}
