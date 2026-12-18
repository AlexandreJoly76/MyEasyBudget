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
    previousEnd: toIsoDay(start - ONE_DAY), // fin de la période d'avant
  }
}

/** « jour restant » ou « jours restants », selon le nombre de jours */
export function getDaysLeftLabel(daysLeft: number): string {
  if (daysLeft === 1) {
    return 'jour restant'
  }
  return 'jours restants'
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

export type PastPeriod = {
  start: string
  end: string
}

/**
 * Les périodes déjà terminées depuis firstDay (par exemple la création du foyer),
 * de la plus récente à la plus ancienne. La période en cours n'en fait pas partie.
 */
export function listPastPeriods(
  firstDay: string,
  today: Date,
  referenceDay: number,
): PastPeriod[] {
  const periods: PastPeriod[] = []
  let period = getPeriod(today, referenceDay)

  // On recule d'une période à chaque tour, tant qu'elle se termine après firstDay
  while (period.previousEnd >= firstDay) {
    periods.push({ start: period.previousStart, end: period.previousEnd })
    period = getPeriod(toLocalDate(period.previousStart), referenceDay)
  }
  return periods
}

/** "2026-11-05" → le 5 novembre 2026 à minuit, heure locale (comme getPeriod l'attend) */
function toLocalDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}
