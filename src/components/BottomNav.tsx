import { Link, NavLink } from 'react-router'
import type { ReactNode } from 'react'

export function BottomNav() {
  return (
    <nav
      aria-label="Navigation"
      className="fixed inset-x-0 bottom-0 border-t border-line bg-surface pb-5"
    >
      <div className="mx-auto flex max-w-md items-center px-2 pt-2">
        <Tab to="/" label="Accueil" icon={<HomeIcon />} />
        <Tab to="/enveloppes" label="Enveloppes" icon={<EnvelopeIcon />} />

        <div className="flex flex-1 justify-center">
          <Link
            to="/ajouter"
            aria-label="Ajouter une dépense"
            className="-mt-6 flex size-15 items-center justify-center rounded-[20px] bg-stamp text-on-stamp ring-5 ring-surface"
          >
            <svg {...ICON_PROPS} width="32" height="32" strokeWidth="2.4">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>

        <Tab to="/epargne" label="Épargne" icon={<SavingsIcon />} />
        <Tab to="/foyer" label="Foyer" icon={<HouseholdIcon />} />
      </div>
    </nav>
  )
}

type TabProps = {
  to: string
  label: string
  icon: ReactNode
}

/** Un onglet de la barre : vert avec une pastille quand on est sur son écran */
function Tab({ to, label, icon }: TabProps) {
  return (
    // end : « / » ne doit être actif que sur l'accueil, pas sur toutes les pages
    <NavLink to={to} end className="flex min-h-14 flex-1 flex-col items-center gap-1">
      {({ isActive }) => (
        <>
          <span
            className={`flex h-7.5 w-13 items-center justify-center rounded-full ${
              isActive ? 'bg-brand-soft text-brand' : 'text-muted'
            }`}
          >
            {icon}
          </span>
          <span
            className={`text-xs font-semibold ${isActive ? 'text-brand' : 'text-muted'}`}
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  )
}

// Réglages communs aux icônes : un trait de la couleur du texte
const ICON_PROPS = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

function HomeIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  )
}

function EnvelopeIcon() {
  return (
    <svg {...ICON_PROPS}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  )
}

function SavingsIcon() {
  return (
    <svg {...ICON_PROPS}>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </svg>
  )
}

function HouseholdIcon() {
  return (
    <svg {...ICON_PROPS}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 14c2.6 0 4.5 1.8 4.5 5" />
    </svg>
  )
}
