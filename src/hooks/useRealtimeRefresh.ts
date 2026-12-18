import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// Les tables inscrites au temps réel (migration « realtime »)
const WATCHED_TABLES = [
  'expenses',
  'categories',
  'salaries',
  'fixed_charges',
  'savings_withdrawals',
  'savings_deposits',
  'period_closures',
  'members',
  'profiles',
]

/**
 * Écoute les changements faits par les autres membres du foyer
 * et recharge les données affichées dès qu'il y en a un.
 */
export function useRealtimeRefresh(householdId: string | undefined) {
  const queryClient = useQueryClient()

  useEffect(() => {
    // Pas encore de foyer : rien à écouter
    if (!householdId) {
      return
    }

    const channel = supabase.channel(`household-${householdId}`)

    for (const table of WATCHED_TABLES) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        // Une dépense change l'accueil, les enveloppes, l'épargne, l'historique… :
        // plutôt que de lister chaque clé touchée, on recharge tout ce qui est affiché.
        // TanStack Query ne refait que les requêtes des écrans ouverts.
        queryClient.invalidateQueries()
      })
    }

    channel.subscribe()

    // On quitte le canal quand le foyer change ou qu'on se déconnecte
    return () => {
      supabase.removeChannel(channel)
    }
  }, [householdId, queryClient])
}
