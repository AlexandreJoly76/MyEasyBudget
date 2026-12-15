const ONE_DAY = 24 * 60 * 60 * 1000 // en millisecondes

/**
 * Calcule la période de budget en cours.
 * Elle va du jour de référence à la veille du suivant :
 *   le 14 déc. avec le jour 5 → du 5 déc. au 4 janv.
 */
export function getPeriod(today: Date, referenceDay: number) {
  const year = today.getFullYear()
  const month = today.getMonth()
  const todayTime = Date.UTC(year, month, today.getDate())

  // Si le jour de référence n'est pas encore passé, la période a commencé le mois dernier
  const alreadyStarted = todayTime >= getReferenceTime(year, month, referenceDay)
  const startMonth = alreadyStarted ? month : month - 1

  const previousStart = getReferenceTime(year, startMonth - 1, referenceDay)
  const start = getReferenceTime(year, startMonth, referenceDay)
  const nextStart = getReferenceTime(year, startMonth + 1, referenceDay)

  return {
    start: toIsoDay(start),
    end: toIsoDay(nextStart - ONE_DAY),
    daysLeft: (nextStart - todayTime) / ONE_DAY, // aujourd'hui compris
    previousStart: toIsoDay(previousStart), // début de la période d'avant
  }
}

/** Le jour de référence d'un mois, ou le dernier jour du mois s'il n'existe pas (31 février) */
function getReferenceTime(year: number, month: number, referenceDay: number): number {
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return Date.UTC(year, month, Math.min(referenceDay, lastDayOfMonth))
}

/** Donne le format de la base de données : "2026-12-05" */
function toIsoDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}
