import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { getRoleLabel, type MemberRole } from '../lib/roles'

type Member = {
  user_id: string
  role: MemberRole
  profile: { display_name: string }
}

type MembersCardProps = {
  householdId: string
  userId: string
  /** Vrai seulement pour le gestionnaire : lui seul distribue les rôles */
  isMainManager: boolean
}

export function MembersCard({ householdId, userId, isMainManager }: MembersCardProps) {
  const queryClient = useQueryClient()
  const [changingUserId, setChangingUserId] = useState('')
  const [error, setError] = useState('')

  // 'roles' à la fin : l'historique a déjà une clé ['members', householdId]
  // qui ne lit pas les mêmes colonnes, il ne faut pas que les deux se mélangent
  const members = useQuery({
    queryKey: ['members', householdId, 'roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('members')
        .select('user_id, role, profile:profiles(display_name)')
        .eq('household_id', householdId)
        .order('joined_at')
        .overrideTypes<Member[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  async function changeRole(member: Member, newRole: MemberRole) {
    setChangingUserId(member.user_id)
    setError('')

    const { error } = await supabase.rpc('set_member_role', {
      p_user_id: member.user_id,
      p_role: newRole,
    })

    setChangingUserId('')

    if (error) {
      setError(error.message)
      return
    }
    await queryClient.invalidateQueries({ queryKey: ['members'] })
  }

  if (members.isPending) return null

  if (members.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger les membres : {members.error.message}
      </p>
    )
  }

  return (
    <section>
      <h2 className="mt-6 mb-1.5 font-title text-[22px]">Membres</h2>
      {isMainManager && (
        <p className="mb-2 text-sm text-muted">
          Un co-gestionnaire peut tout modifier et supprimer, comme toi. Lui seul ne peut
          pas changer les rôles.
        </p>
      )}

      <ul className="divide-y divide-line rounded-lg border border-line bg-surface px-4">
        {members.data.map((member) => {
          const isMe = member.user_id === userId
          // Le gestionnaire peut changer le rôle de tout le monde, sauf le sien
          const canChangeRole = isMainManager && member.role !== 'manager'
          const isChanging = changingUserId === member.user_id

          return (
            <li key={member.user_id} className="flex items-center gap-3 py-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-title text-lg text-brand"
              >
                {member.profile.display_name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {member.profile.display_name}
                  {isMe && <span className="text-muted"> (toi)</span>}
                </p>
                <p className="text-sm text-muted first-letter:uppercase">
                  {getRoleLabel(member.role)}
                </p>
              </div>

              {canChangeRole && member.role === 'member' && (
                <button
                  type="button"
                  disabled={isChanging}
                  onClick={() => changeRole(member, 'co_manager')}
                  className="py-2 text-sm font-semibold text-brand disabled:opacity-60"
                >
                  Nommer co-gestionnaire
                </button>
              )}
              {canChangeRole && member.role === 'co_manager' && (
                <button
                  type="button"
                  disabled={isChanging}
                  onClick={() => changeRole(member, 'member')}
                  className="py-2 text-sm font-semibold text-danger disabled:opacity-60"
                >
                  Retirer le rôle
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </section>
  )
}
