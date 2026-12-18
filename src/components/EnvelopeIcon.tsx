import { getEnvelopeColorClasses, getEnvelopeIcon } from '../lib/envelopeStyle'

type EnvelopeIconProps = {
  icon: string
  color: string
  /** small : dans les boutons du formulaire ; normal : dans les listes */
  size?: 'small' | 'normal'
}

/** L'icône d'une enveloppe : un dessin en deux tons sur une pastille de couleur */
export function EnvelopeIcon({ icon, color, size = 'normal' }: EnvelopeIconProps) {
  const choice = getEnvelopeIcon(icon)

  let boxClasses = 'size-10 rounded-[10px]'
  let iconSize = 24
  if (size === 'small') {
    boxClasses = 'size-8 rounded-[10px]'
    iconSize = 20
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center ${boxClasses} ${getEnvelopeColorClasses(color)}`}
    >
      <choice.Icon size={iconSize} weight="duotone" />
    </span>
  )
}
