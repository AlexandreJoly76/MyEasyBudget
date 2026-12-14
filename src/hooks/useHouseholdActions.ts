import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function useJoinHousehold() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (code: string) => {
      const { error } = await supabase.rpc('join_household', { p_code: code })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['membership'] }),
  })
}

type NewHousehold = { name: string; referenceDay: number }

export function useCreateHousehold() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ name, referenceDay }: NewHousehold) => {
      const { error } = await supabase.rpc('create_household', {
        p_name: name,
        p_reference_day: referenceDay,
      })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['membership'] }),
  })
}
