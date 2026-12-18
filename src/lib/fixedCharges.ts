/**
 * Total des charges fixes qui comptent ce mois-ci :
 * une charge en pause reste affichée mais n'est pas additionnée.
 */
export function sumActiveFixedCharges(
  fixedCharges: { amount_cents: number; is_paused: boolean }[],
): number {
  let totalCents = 0
  for (const fixedCharge of fixedCharges) {
    if (!fixedCharge.is_paused) {
      totalCents += fixedCharge.amount_cents
    }
  }
  return totalCents
}
