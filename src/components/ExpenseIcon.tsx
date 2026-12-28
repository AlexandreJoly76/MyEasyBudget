import { findBrand } from '../lib/brands'
import { BrandLogo } from './BrandLogo'
import { EnvelopeIcon } from './EnvelopeIcon'

type ExpenseIconProps = {
  note: string | null
  category: { icon: string; color: string }
}

/** Devant une dépense : le logo de l'enseigne citée dans la note, sinon l'icône de l'enveloppe */
export function ExpenseIcon({ note, category }: ExpenseIconProps) {
  const brand = findBrand(note)
  if (brand) {
    return <BrandLogo brand={brand} />
  }
  return <EnvelopeIcon icon={category.icon} color={category.color} />
}
