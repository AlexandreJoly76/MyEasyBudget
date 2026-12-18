// Le titre affiché en haut de chaque écran, selon son adresse
const SCREEN_TITLES: Record<string, string> = {
  '/historique': 'Historique',
  '/ajouter': 'Nouvelle dépense',
  '/enveloppes': 'Enveloppes',
  '/epargne': 'Épargne',
  '/foyer': 'Foyer',
  '/cloture': 'Clôtures',
  '/profil': 'Mon profil',
}

/** Le titre de l'écran ; l'accueil (et toute adresse inconnue) affiche le nom du foyer */
export function getScreenTitle(pathname: string, householdName: string): string {
  return SCREEN_TITLES[pathname] ?? householdName
}
