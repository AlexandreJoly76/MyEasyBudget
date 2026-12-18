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

/**
 * Le jour d'une date, à l'heure locale, au format de la base : → "2026-12-05".
 * On n'utilise pas toISOString(), qui passe en UTC : à 0 h 30 à Paris, il donnerait la veille.
 */
export function toLocalIsoDay(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Formate un jour avec le jour de la semaine : "2026-12-14" → "lun. 14 déc." */
export function formatDayWithWeekday(day: string): string {
  return new Date(day).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

/**
 * Formate un jour par rapport à aujourd'hui : « Aujourd'hui », « Hier »,
 * sinon le jour avec le jour de la semaine (« lun. 14 déc. »).
 * Les deux jours sont au format de la base : "2026-12-14".
 */
export function formatRelativeDay(day: string, today: string): string {
  if (day === today) {
    return "Aujourd'hui"
  }

  // La veille d'aujourd'hui, calculée en UTC comme les autres jours de la base
  const yesterday = new Date(today)
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)
  if (day === yesterday.toISOString().slice(0, 10)) {
    return 'Hier'
  }

  return formatDayWithWeekday(day)
}

/** Formate un jour en toutes lettres : "2026-12-18" → "vendredi 18 décembre" */
export function formatLongDay(day: string): string {
  return new Date(day).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

/**
 * Le jour d'une dépense écrit en toutes lettres, sous le formulaire :
 * « Aujourd'hui, vendredi 18 décembre », « Hier, jeudi 17 décembre », sinon « mercredi 16 décembre ».
 */
export function formatSpentOnLabel(day: string, today: string): string {
  const longDay = formatLongDay(day)

  const relativeDay = formatRelativeDay(day, today)
  if (relativeDay === "Aujourd'hui" || relativeDay === 'Hier') {
    return `${relativeDay}, ${longDay}`
  }
  return longDay
}
