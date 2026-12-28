import { Link } from 'react-router'
import { useProfile } from '../hooks/useProfile'
import { Avatar } from './Avatar'

/** Pastille ronde avec la photo ou l'initiale, en haut de l'écran : ouvre le profil */
export function ProfileButton({ userId }: { userId: string }) {
  const profile = useProfile(userId)

  return (
    <Link
      to="/profil"
      aria-label="Mon profil"
      className="size-11 shrink-0 rounded-full bg-brand-soft"
    >
      {profile.data && (
        <Avatar
          displayName={profile.data.display_name}
          photo={profile.data.photo}
          sizeClasses="size-11 text-lg"
        />
      )}
    </Link>
  )
}
