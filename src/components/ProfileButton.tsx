import { Link } from 'react-router'
import { useProfile } from '../hooks/useProfile'
import { getInitial } from '../lib/profile'

/** Pastille ronde avec l'initiale du pseudo, en haut de l'écran : ouvre le profil */
export function ProfileButton({ userId }: { userId: string }) {
  const profile = useProfile(userId)

  let initial = ''
  if (profile.data) {
    initial = getInitial(profile.data.display_name)
  }

  return (
    <Link
      to="/profil"
      aria-label="Mon profil"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft font-title text-lg font-bold text-brand"
    >
      {initial}
    </Link>
  )
}
