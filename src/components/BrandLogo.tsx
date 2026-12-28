import type { Brand } from '../lib/brands'

/** Le logo d'une enseigne. Le fond reste blanc en mode sombre : certains logos sont noirs */
export function BrandLogo({ brand }: { brand: Brand }) {
  const { logo } = brand

  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-white"
    >
      {'url' in logo ? (
        <img src={logo.url} alt="" className="size-8.5 object-contain" />
      ) : (
        <svg width="28" height="28" viewBox="0 0 24 24" fill={`#${logo.hex}`}>
          <path d={logo.path} />
        </svg>
      )}
    </span>
  )
}
