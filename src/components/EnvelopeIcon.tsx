import { getEnvelopeColorClasses, getEnvelopeIcon } from '../lib/envelopeStyle'

type EnvelopeIconProps = {
  icon: string
  color: string
  /** small : dans les boutons du formulaire ; normal : dans les listes */
  size?: 'small' | 'normal'
}

/** L'icône d'une enveloppe : un dessin au trait sur une pastille de couleur */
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
      <choice.Icon size={iconSize} weight="regular" />
    </span>
  )
}

/** Le dessin seul, sans pastille : il prend la couleur du texte autour */
export function EnvelopeIconDrawing({ icon, size }: { icon: string; size: number }) {
  const choice = getEnvelopeIcon(icon)
  return <choice.Icon size={size} weight="regular" aria-hidden="true" />
}
