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
    <section>
      <h2 className="mt-6 mb-1.5 font-title text-[22px]">
        Du {formatShortDay(periodStart)} au {formatShortDay(periodEnd)}
      </h2>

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
          className="mt-3 h-13 w-full rounded-lg border-[1.5px] border-brand font-bold text-brand"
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
    <dl className="divide-y divide-dashed divide-line rounded-lg border border-line bg-surface px-4 py-1">
      <Figure label="Revenu du foyer" cents={figures.income_cents} />
      <Figure label="Charges fixes" cents={-figures.fixed_charges_cents} />
      <Figure label="Dépenses variables" cents={-figures.expenses_cents} />
      <Figure label="Reste" cents={remainingCents} />
    </dl>
  )
}

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-title text-lg">{formatEuros(cents)}</dd>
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

  // Le bouton dit exactement ce qui va se passer
  let submitLabel = 'Clôturer la période'
  if (loading) {
    submitLabel = 'Patiente…'
  } else if (savedIsValid && savedCents > 0) {
    submitLabel = `Clôturer et épargner ${formatEuros(savedCents)}`
  } else if (savedIsValid) {
    submitLabel = 'Clôturer sans épargner'
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="divide-y divide-dashed divide-line rounded-lg border border-line bg-surface px-4 py-1">
        <LedgerField label="Revenu du foyer" value={income} onChange={setIncome} />
        <LedgerField
          label="Charges fixes"
          value={fixedCharges}
          onChange={setFixedCharges}
        />
        <LedgerField label="Dépenses variables" value={expenses} onChange={setExpenses} />
        <p className="py-2 text-sm text-muted">
          Calculé pour toi. Corrige un chiffre s'il n'est pas juste.
        </p>
      </div>

      {/* L'enveloppe qu'on scelle : ce qui reste, et ce qu'on met de côté */}
      <div className="relative mt-3.5 overflow-hidden rounded-lg bg-hero p-5.5 text-on-hero">
        <svg
          viewBox="0 0 100 30"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-27 w-full"
        >
          <path
            d="M0 0 50 25 100 0"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".18"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative">
          <p className="text-[15px] font-semibold text-hero-muted">
            Il reste sur la période
          </p>
          <p className="mt-1.5 font-title text-5xl leading-none">
            {formatEuros(remainingCents)}
          </p>

          {remainingCents > 0 ? (
            <>
              <p className="mt-5.5 mb-2 text-[15px] font-semibold text-hero-muted">
                À mettre de côté
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <ChoiceButton
                  label="Tout"
                  isSelected={savedCents === remainingCents}
                  onClick={() => setSaved(centsToEurosText(remainingCents))}
                />
                <ChoiceButton
                  label="La moitié"
                  isSelected={savedCents === halfCents}
                  onClick={() => setSaved(centsToEurosText(halfCents))}
                />
                <ChoiceButton
                  label="Rien"
                  isSelected={savedCents === 0}
                  onClick={() => setSaved('0')}
                />
              </div>
              <label className="mt-3 flex items-center gap-3">
                <span className="flex-1 text-[15px] text-hero-muted">
                  Ou un autre montant
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={saved}
                  onChange={(e) => setSaved(e.target.value)}
                  className="h-11 w-30 rounded-lg bg-white/12 px-3 text-right font-title text-lg text-on-hero"
                />
              </label>
              {savedCents > maxSavedCents && (
                <p className="mt-2 text-sm font-semibold">
                  C'est plus que ce qui reste ({formatEuros(remainingCents)}).
                </p>
              )}
            </>
          ) : (
            <p className="mt-4 text-[15px]">
              Le foyer a dépensé plus que ses revenus : rien à épargner cette fois.
            </p>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-4 h-14 w-full rounded-lg bg-stamp font-bold text-on-stamp disabled:opacity-60"
      >
        {submitLabel}
      </button>
    </form>
  )
}

type LedgerFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
}

/** Une ligne du carnet : le libellé à gauche, le montant corrigeable à droite */
function LedgerField({ label, value, onChange }: LedgerFieldProps) {
  return (
    <label className="flex items-center gap-3 py-2">
      <span className="flex-1 text-muted">{label}</span>
      <input
        type="text"
        inputMode="decimal"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-30 rounded-lg border border-line bg-background px-3 text-right font-title text-lg"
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

/** Un raccourci de montant, posé sur l'enveloppe verte : blanc quand il est choisi */
function ChoiceButton({ label, isSelected, onClick }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={`h-10.5 rounded-lg text-[15px] font-bold ${
        isSelected ? 'bg-white text-hero' : 'bg-white/12 text-on-hero'
      }`}
    >
      {label}
    </button>
  )
}
