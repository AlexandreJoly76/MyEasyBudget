import { useMemberPhotos } from '../hooks/useMemberPhotos'
import { Avatar } from './Avatar'

type MemberAvatarProps = {
  householdId: string
  /** null pour l'auteur d'une dépense dont le compte n'existe plus */
  userId: string | null
  displayName: string
  sizeClasses: string
}

/** Le rond d'un membre dans une liste, à côté de son nom */
export function MemberAvatar({
  householdId,
  userId,
  displayName,
  sizeClasses,
}: MemberAvatarProps) {
  const photos = useMemberPhotos(householdId)

  // Pas de photo (ou pas encore chargée, ou en erreur) : l'initiale suffit,
  // le nom est toujours écrit à côté
  let photo: string | null = null
  if (photos.data && userId) {
    photo = photos.data[userId] ?? null
  }

  return <Avatar displayName={displayName} photo={photo} sizeClasses={sizeClasses} />
}
