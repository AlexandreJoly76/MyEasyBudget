import { findBrand } from '../lib/brands'
import { BrandLogo } from './BrandLogo'
import { EnvelopeIcon } from './EnvelopeIcon'

type BrandOrIconProps = {
  /** La note d'une dépense ou le nom d'une charge fixe */
  text: string | null
  icon: string
  color: string
}

/** Le logo de l'enseigne citée dans le texte ; sinon l'icône, dans sa couleur */
export function BrandOrIcon({ text, icon, color }: BrandOrIconProps) {
  const brand = findBrand(text)
  if (brand) {
    return <BrandLogo brand={brand} />
  }
  return <EnvelopeIcon icon={icon} color={color} />
}
