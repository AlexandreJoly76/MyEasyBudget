import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

type MemberPhoto = {
  user_id: string
  profile: { photo: string | null }
}

/**
 * Les photos des membres du foyer, rangées par identifiant de personne.
 * Elles sont chargées une seule fois ici, et pas avec chaque dépense :
 * sinon la même photo serait téléchargée autant de fois qu'il y a de lignes.
 */
export function useMemberPhotos(householdId: string) {
  return useQuery({
    // 'photos' à la fin : d'autres clés ['members', householdId] lisent d'autres colonnes
    queryKey: ['members', householdId, 'photos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('members')
        .select('user_id, profile:profiles(photo)')
        .eq('household_id', householdId)
        .overrideTypes<MemberPhoto[], { merge: false }>()
      if (error) throw error

      const photos: Record<string, string | null> = {}
      for (const member of data) {
        photos[member.user_id] = member.profile.photo
      }
      return photos
    },
  })
}
