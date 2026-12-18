/** Longueur maximale d'un pseudo, la même que dans la base (profiles.display_name) */
export const DISPLAY_NAME_MAX_LENGTH = 40

/** Nettoie un pseudo saisi : pas d'espaces au début, à la fin, ni en double */
export function cleanDisplayName(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

/** Première lettre du pseudo, en majuscule, pour la pastille du profil */
export function getInitial(displayName: string): string {
  // Array.from découpe par caractère : un emoji n'est pas coupé en deux
  const firstCharacter = Array.from(displayName.trim())[0]
  if (!firstCharacter) {
    return '?'
  }
  return firstCharacter.toUpperCase()
}
