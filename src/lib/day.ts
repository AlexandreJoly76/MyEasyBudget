/**
 * Formate un jour de la base de données en jour court : "2026-12-05" → "5 déc."
 * timeZone: 'UTC' évite que le jour se décale selon le fuseau horaire.
 */
export function formatShortDay(day: string): string {
  return new Date(day).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}
