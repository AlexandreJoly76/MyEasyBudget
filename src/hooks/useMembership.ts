import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { MemberRole } from '../lib/roles'

export type Membership = {
  household_id: string
  role: MemberRole
  household: { name: string; reference_day: number; created_at: string }
}

export function useMembership(userId: string) {
  return useQuery({
    queryKey: ['membership', userId],
    queryFn: async (): Promise<Membership | null> => {
      const { data, error } = await supabase
        .from('members')
        .select(
          'household_id, role, household:households(name, reference_day, created_at)',
        )
        .eq('user_id', userId)
        .maybeSingle()
        .overrideTypes<Membership, { merge: false }>()

      if (error) throw error
      return data
    },
  })
}
