import { getInitial } from '../lib/profile'

type AvatarProps = {
  displayName: string
  photo: string | null
  /** La taille du rond et celle de l'initiale, ex. "size-10 text-lg" */
  sizeClasses: string
}

/** Le rond d'un membre : sa photo, ou l'initiale de son pseudo. Décoratif : le nom est à côté */
export function Avatar({ displayName, photo, sizeClasses }: AvatarProps) {
  if (photo) {
    return (
      <img
        src={photo}
        alt=""
        className={`shrink-0 rounded-full object-cover ${sizeClasses}`}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-title text-brand ${sizeClasses}`}
    >
      {getInitial(displayName)}
    </span>
  )
}
