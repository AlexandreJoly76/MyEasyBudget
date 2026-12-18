export type MemberRole = 'manager' | 'co_manager' | 'member'

/** Le gestionnaire et les co-gestionnaires gèrent le foyer (enveloppes, charges, clôtures…) */
export function canManage(role: MemberRole): boolean {
  return role === 'manager' || role === 'co_manager'
}

/** Le nom du rôle tel qu'on l'affiche */
export function getRoleLabel(role: MemberRole): string {
  if (role === 'manager') {
    return 'gestionnaire'
  } else if (role === 'co_manager') {
    return 'co-gestionnaire'
  } else {
    return 'membre'
  }
}
