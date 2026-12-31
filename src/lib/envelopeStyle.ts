import {
  AirplaneIcon,
  BabyIcon,
  BankIcon,
  BarbellIcon,
  CarProfileIcon,
  CigaretteIcon,
  CoffeeIcon,
  DeviceMobileIcon,
  DropIcon,
  FlameIcon,
  ForkKnifeIcon,
  GameControllerIcon,
  GasPumpIcon,
  GiftIcon,
  GraduationCapIcon,
  HeartbeatIcon,
  HouseLineIcon,
  LightningIcon,
  PackageIcon,
  PawPrintIcon,
  PiggyBankIcon,
  PopcornIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  ShoppingCartSimpleIcon,
  TelevisionIcon,
  TShirtIcon,
  WifiHighIcon,
  WrenchIcon,
  type Icon,
} from '@phosphor-icons/react'

type EnvelopeIconChoice = {
  /** Le nom enregistré dans la base (colonne icon des enveloppes et des charges fixes) */
  key: string
  /** Pour les lecteurs d'écran, dans la grille de choix */
  label: string
  Icon: Icon
}

/** Les icônes proposées au gestionnaire, dans l'ordre de la grille */
export const ENVELOPE_ICONS: EnvelopeIconChoice[] = [
  { key: 'shopping-cart', label: 'Panier', Icon: ShoppingCartSimpleIcon },
  { key: 'car', label: 'Voiture', Icon: CarProfileIcon },
  { key: 'heartbeat', label: 'Santé', Icon: HeartbeatIcon },
  { key: 'popcorn', label: 'Loisirs', Icon: PopcornIcon },
  { key: 'game-controller', label: 'Jeux vidéo', Icon: GameControllerIcon },
  { key: 'house', label: 'Maison', Icon: HouseLineIcon },
  { key: 'fork-knife', label: 'Restaurant', Icon: ForkKnifeIcon },
  { key: 'gas-pump', label: 'Carburant', Icon: GasPumpIcon },
  { key: 'lightning', label: 'Énergie', Icon: LightningIcon },
  { key: 't-shirt', label: 'Vêtements', Icon: TShirtIcon },
  { key: 'baby', label: 'Enfants', Icon: BabyIcon },
  { key: 'paw-print', label: 'Animaux', Icon: PawPrintIcon },
  { key: 'graduation-cap', label: 'Études', Icon: GraduationCapIcon },
  { key: 'airplane', label: 'Voyages', Icon: AirplaneIcon },
  { key: 'gift', label: 'Cadeaux', Icon: GiftIcon },
  { key: 'device-mobile', label: 'Téléphone', Icon: DeviceMobileIcon },
  { key: 'barbell', label: 'Sport', Icon: BarbellIcon },
  { key: 'coffee', label: 'Café', Icon: CoffeeIcon },
  { key: 'cigarette', label: 'Tabac et vapoteuse', Icon: CigaretteIcon },
  { key: 'piggy-bank', label: 'Tirelire', Icon: PiggyBankIcon },
  { key: 'wrench', label: 'Travaux', Icon: WrenchIcon },
  { key: 'package', label: 'Divers', Icon: PackageIcon },
  { key: 'shield', label: 'Assurance', Icon: ShieldCheckIcon },
  { key: 'wifi', label: 'Internet', Icon: WifiHighIcon },
  { key: 'television', label: 'Abonnements', Icon: TelevisionIcon },
  { key: 'drop', label: 'Eau', Icon: DropIcon },
  { key: 'flame', label: 'Chauffage', Icon: FlameIcon },
  { key: 'bank', label: 'Banque', Icon: BankIcon },
  { key: 'receipt', label: 'Facture', Icon: ReceiptIcon },
]

type EnvelopeColorChoice = {
  /** Le nom enregistré dans la base (colonne color des enveloppes et des charges fixes) */
  key: string
  label: string
  /** Fond pastel et icône foncée, en clair et en sombre (dark:) */
  classes: string
}

// Exception aux couleurs du thème (index.css) : on prend la palette de Tailwind,
// qui a déjà ses nuances claires et foncées. Les classes doivent être écrites
// en entier ici, sinon Tailwind ne les trouve pas et ne les génère pas.
const GRAY_CLASSES =
  'bg-stone-200 text-stone-700 dark:bg-stone-400/15 dark:text-stone-300'

export const ENVELOPE_COLORS: EnvelopeColorChoice[] = [
  {
    key: 'amber',
    label: 'Ambre',
    classes: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  },
  {
    key: 'blue',
    label: 'Bleu',
    classes: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
  },
  {
    key: 'pink',
    label: 'Rose',
    classes: 'bg-pink-100 text-pink-700 dark:bg-pink-400/15 dark:text-pink-300',
  },
  {
    key: 'violet',
    label: 'Violet',
    classes: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  },
  {
    key: 'green',
    label: 'Vert',
    classes:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  },
  { key: 'gray', label: 'Gris', classes: GRAY_CLASSES },
  {
    key: 'coral',
    label: 'Corail',
    classes: 'bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
  },
  {
    key: 'lime',
    label: 'Anis',
    classes: 'bg-lime-100 text-lime-700 dark:bg-lime-400/15 dark:text-lime-300',
  },
]

/** L'icône à dessiner pour un nom de la base ; « package » si le nom est inconnu */
export function getEnvelopeIcon(key: string): EnvelopeIconChoice {
  const choice = ENVELOPE_ICONS.find((icon) => icon.key === key)
  if (choice) {
    return choice
  }
  return { key: 'package', label: 'Divers', Icon: PackageIcon }
}

/** Les classes de couleur pour un nom de la base ; gris si le nom est inconnu */
export function getEnvelopeColorClasses(key: string): string {
  const choice = ENVELOPE_COLORS.find((color) => color.key === key)
  if (choice) {
    return choice.classes
  }
  return GRAY_CLASSES
}
