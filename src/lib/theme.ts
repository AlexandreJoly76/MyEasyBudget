/** Le choix d'apparence : suivre le téléphone, ou forcer le clair ou le sombre */
export type ThemeChoice = 'system' | 'light' | 'dark'

// Le choix est gardé sur l'appareil, pas dans Supabase : chacun règle son téléphone.
// index.html lit la même clé avant l'affichage de la page.
const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Rien d'enregistré, ou une valeur inconnue : on suit le téléphone */
export function toThemeChoice(savedValue: string | null): ThemeChoice {
  if (savedValue === 'light' || savedValue === 'dark') {
    return savedValue
  }
  return 'system'
}

export function shouldUseDarkTheme(
  choice: ThemeChoice,
  systemPrefersDark: boolean,
): boolean {
  if (choice === 'dark') {
    return true
  }
  if (choice === 'light') {
    return false
  }
  return systemPrefersDark
}

export function getSavedTheme(): ThemeChoice {
  return toThemeChoice(localStorage.getItem(STORAGE_KEY))
}

/** Pose data-theme sur <html> : les couleurs de index.css et les classes dark: en dépendent */
export function applyTheme(choice: ThemeChoice) {
  const systemPrefersDark = window.matchMedia(DARK_QUERY).matches
  if (shouldUseDarkTheme(choice, systemPrefersDark)) {
    document.documentElement.dataset.theme = 'dark'
  } else {
    document.documentElement.dataset.theme = 'light'
  }
}

export function saveTheme(choice: ThemeChoice) {
  if (choice === 'system') {
    localStorage.removeItem(STORAGE_KEY)
  } else {
    localStorage.setItem(STORAGE_KEY, choice)
  }
  applyTheme(choice)
}

/** En automatique, l'appli change avec le téléphone (quand il passe en sombre le soir, par exemple) */
export function followSystemTheme() {
  window.matchMedia(DARK_QUERY).addEventListener('change', () => {
    applyTheme(getSavedTheme())
  })
}
