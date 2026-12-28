import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export type Profile = {
  display_name: string
  /** Petite image JPEG écrite en texte (data URL), ou null sans photo */
  photo: string | null
}

/** Le profil de la personne connectée (son pseudo et sa photo) */
export function useProfile(userId: string) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async (): Promise<Profile> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, photo')
        .eq('id', userId)
        .single()
        .overrideTypes<Profile, { merge: false }>()

      if (error) throw error
      return data
    },
  })
}
