import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { centsToEurosText, eurosToCents, formatEuros } from '../lib/money'
import { sumCents } from '../lib/savings'
import { formatShortDay } from '../lib/day'

type Figures = {
  income_cents: number
  fixed_charges_cents: number
  expenses_cents: number
  saved_cents: number
}

type PeriodClosureProps = {
  householdId: string
  isManager: boolean
  periodStart: string
  periodEnd: string
}

/** Le bilan d'une période terminée : à clôturer, ou déjà clôturé (et corrigeable) */
export function PeriodClosure({
  householdId,
  isManager,
  periodStart,
  periodEnd,
}: PeriodClosureProps) {
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)

  const closure = useQuery({
    queryKey: ['closure', householdId, periodStart],
    queryFn: async () => {
      const [existing, salaries, fixedCharges, expenses] = await Promise.all([
        supabase
          .from('period_closures')
          .select('income_cents, fixed_charges_cents, expenses_cents, saved_cents')
          .eq('household_id', householdId)
          .eq('period_start', periodStart)
          .maybeSingle()
          .overrideTypes<Figures, { merge: false }>(),
        supabase
          .from('salaries')
          .select('amount_cents')
          .eq('household_id', householdId)
          .eq('period_start', periodStart),
        supabase
          .from('fixed_charges')
          .select('amount_cents')
          .eq('household_id', householdId)
          // Une charge en pause ne compte pas
          .eq('is_paused', false),
        supabase
          .from('expenses')
          .select('amount_cents')
          .eq('household_id', householdId)
          .gte('spent_on', periodStart)
          .lte('spent_on', periodEnd),
      ])

      if (existing.error) throw existing.error
      if (salaries.error) throw salaries.error
      if (fixedCharges.error) throw fixedCharges.error
      if (expenses.error) throw expenses.error

      // Déjà clôturée : on montre les chiffres enregistrés, pas ceux d'aujourd'hui
      if (existing.data) {
        return { isClosed: true, figures: existing.data }
      }

      // Pas encore clôturée : on propose les chiffres calculés, que le gestionnaire peut corriger
      const figures: Figures = {
        income_cents: sumCents(salaries.data.map((salary) => salary.amount_cents)),
        fixed_charges_cents: sumCents(
          fixedCharges.data.map((charge) => charge.amount_cents),
        ),
        expenses_cents: sumCents(expenses.data.map((expense) => expense.amount_cents)),
        saved_cents: 0,
      }
      return { isClosed: false, figures }
    },
  })

  async function handleSaved() {
    setIsEditing(false)
    await closure.refetch()
    await queryClient.invalidateQueries({ queryKey: ['closed-periods'] })
    await queryClient.invalidateQueries({ queryKey: ['savings-account'] })
  }

  if (closure.isPending) return null

  if (closure.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger la fin de période : {closure.error.message}
      </p>
    )
  }

  const { isClosed, figures } = closure.data
  const showForm = isManager && (!isClosed || isEditing)

  return (
    <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Fin de période</h2>
      <p className="text-sm text-muted">
        Du {formatShortDay(periodStart)} au {formatShortDay(periodEnd)}
      </p>

      {showForm ? (
        <ClosureForm
          householdId={householdId}
          periodStart={periodStart}
          initialFigures={figures}
          onSaved={handleSaved}
        />
      ) : (
        <ClosureSummary figures={figures} />
      )}

      {isClosed && !isEditing && (
        <p role="status" className="mt-3 font-medium text-brand">
          Période clôturée : {formatEuros(figures.saved_cents)} versés à l'épargne.
        </p>
      )}

      {isClosed && !isEditing && isManager && (
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="mt-3 h-12 w-full rounded-2xl border border-brand font-bold text-brand"
        >
          Modifier cette clôture
        </button>
      )}

      {!isClosed && !isManager && (
        <p className="mt-3 text-sm text-muted">
          Seul le gestionnaire peut clôturer la période.
        </p>
      )}
    </section>
  )
}

/** Les chiffres de la période, en lecture seule */
function ClosureSummary({ figures }: { figures: Figures }) {
  const remainingCents =
    figures.income_cents - figures.fixed_charges_cents - figures.expenses_cents

  return (
    <dl className="mt-3 divide-y divide-line">
      <Figure label="Revenu du foyer" cents={figures.income_cents} />
      <Figure label="Charges fixes" cents={-figures.fixed_charges_cents} />
      <Figure label="Dépenses variables" cents={-figures.expenses_cents} />
      <Figure label="Reste" cents={remainingCents} />
    </dl>
  )
}

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <div className="flex justify-between gap-3 py-2">
      <dt>{label}</dt>
      <dd className="font-bold">{formatEuros(cents)}</dd>
    </div>
  )
}

type ClosureFormProps = {
  householdId: string
  periodStart: string
  initialFigures: Figures
  onSaved: () => Promise<void>
}

/** Le formulaire de clôture : chiffres pré-remplis et corrigeables, puis montant épargné */
function ClosureForm({
  householdId,
  periodStart,
  initialFigures,
  onSaved,
}: ClosureFormProps) {
  const [income, setIncome] = useState(centsToEurosText(initialFigures.income_cents))
  const [fixedCharges, setFixedCharges] = useState(
    centsToEurosText(initialFigures.fixed_charges_cents),
  )
  const [expenses, setExpenses] = useState(
    centsToEurosText(initialFigures.expenses_cents),
  )
  const [saved, setSaved] = useState(centsToEurosText(initialFigures.saved_cents))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const incomeCents = eurosToCents(income)
  const fixedChargesCents = eurosToCents(fixedCharges)
  const expensesCents = eurosToCents(expenses)
  const savedCents = eurosToCents(saved)

  const remainingCents = incomeCents - fixedChargesCents - expensesCents
  // En cas de déficit, il n'y a rien à épargner
  const maxSavedCents = Math.max(remainingCents, 0)
  const halfCents = Math.floor(remainingCents / 2)

  const figuresAreValid = incomeCents >= 0 && fixedChargesCents >= 0 && expensesCents >= 0
  const savedIsValid = savedCents >= 0 && savedCents <= maxSavedCents
  const canSubmit = figuresAreValid && savedIsValid && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    // upsert : crée la clôture, ou la corrige si elle existe déjà
    const { error } = await supabase.from('period_closures').upsert({
      household_id: householdId,
      period_start: periodStart,
      income_cents: incomeCents,
      fixed_charges_cents: fixedChargesCents,
      expenses_cents: expensesCents,
      saved_cents: savedCents,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    await onSaved()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
      <AmountField label="Revenu du foyer" value={income} onChange={setIncome} />
      <AmountField
        label="Charges fixes"
        value={fixedCharges}
        onChange={setFixedCharges}
      />
      <AmountField label="Dépenses variables" value={expenses} onChange={setExpenses} />
      <p className="text-sm text-muted">
        Ces chiffres sont calculés pour toi. Corrige-les s'ils ne sont pas justes.
      </p>

      <p className="font-semibold">Reste : {formatEuros(remainingCents)}</p>

      {remainingCents > 0 ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            <ChoiceButton
              label="Tout épargner"
              isSelected={savedCents === remainingCents}
              onClick={() => setSaved(centsToEurosText(remainingCents))}
            />
            <ChoiceButton
              label="Moitié"
              isSelected={savedCents === halfCents}
              onClick={() => setSaved(centsToEurosText(halfCents))}
            />
            <ChoiceButton
              label="Rien"
              isSelected={savedCents === 0}
              onClick={() => setSaved('0')}
            />
          </div>
          <AmountField label="À l'épargne" value={saved} onChange={setSaved} />
          {savedCents > maxSavedCents && (
            <p className="text-sm text-danger">
              C'est plus que ce qui reste ({formatEuros(remainingCents)}).
            </p>
          )}
        </>
      ) : (
        <p className="text-sm">
          Le foyer a dépensé plus que ses revenus : rien à épargner cette fois.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Valider la clôture'}
      </button>
    </form>
  )
}

type AmountFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
}

function AmountField({ label, value, onChange }: AmountFieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <input
        type="text"
        inputMode="decimal"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
      />
    </label>
  )
}

type ChoiceButtonProps = {
  label: string
  /** Vrai quand le montant épargné correspond à ce choix */
  isSelected: boolean
  onClick: () => void
}

/** Un raccourci de montant : en vert quand il est choisi, bordure verte au survol */
function ChoiceButton({ label, isSelected, onClick }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={`h-11 rounded-xl border text-sm font-semibold hover:border-brand ${
        isSelected ? 'border-brand bg-brand text-on-brand' : 'border-line bg-background'
      }`}
    >
      {label}
    </button>
  )
}
