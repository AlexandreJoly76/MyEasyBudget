import type { Brand } from '../lib/brands'

/** Le logo d'une enseigne. Le fond reste blanc en mode sombre : certains logos sont noirs */
export function BrandLogo({ brand }: { brand: Brand }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-white"
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill={`#${brand.logo.hex}`}>
        <path d={brand.logo.path} />
      </svg>
    </span>
  )
}
