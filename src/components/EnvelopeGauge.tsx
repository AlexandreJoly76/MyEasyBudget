import { getEnvelopeColorClasses } from '../lib/envelopeStyle'

type EnvelopeGaugeProps = {
  spentCents: number
  budgetCents: number
  /** La couleur de l'enveloppe (categories.color) */
  color: string
}

/** La jauge d'une enveloppe, dans sa couleur ; rouge quand le budget est dépassé */
export function EnvelopeGauge({ spentCents, budgetCents, color }: EnvelopeGaugeProps) {
  // Un budget de 0 € est épuisé d'office : jauge pleine
  let percent = 100
  if (budgetCents > 0) {
    percent = Math.min(100, Math.round((spentCents / budgetCents) * 100))
  }

  // Les classes de l'enveloppe donnent un fond pâle et un texte foncé.
  // bg-current! peint la barre avec ce texte foncé ; le « ! » l'emporte sur le fond pâle.
  let fillClasses = `${getEnvelopeColorClasses(color)} bg-current!`
  if (spentCents > budgetCents) {
    fillClasses = 'bg-danger'
  }

  return (
    <div className="h-1.5 rounded-full bg-line">
      <div
        className={`h-1.5 rounded-full ${fillClasses}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
