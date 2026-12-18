import { useState, type ReactNode } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { formatLongDay, formatShortDay } from '../lib/day'
import { sumCents } from '../lib/savings'
import { groupExpensesByDay } from '../lib/expenseHistory'
import type { PastPeriod } from '../lib/period'
import { EXPENSE_COLUMNS, ExpenseRow, type Expense } from './ExpenseRow'

type Member = {
  user_id: string
  profile: { display_name: string }
}

type ExpenseHistoryProps = {
  householdId: string
  userId: string
  isManager: boolean
  /** La période en cours, puis les périodes terminées, de la plus récente à la plus ancienne */
  periods: PastPeriod[]
}

/** L'écran /historique : toutes les dépenses d'une période, par jour, avec des filtres */
export function ExpenseHistory({
  householdId,
  userId,
  isManager,
  periods,
}: ExpenseHistoryProps) {
  const [periodStart, setPeriodStart] = useState(periods[0].start)
  // '' veut dire « toutes les enveloppes » et « tout le monde »
  const [categoryId, setCategoryId] = useState('')
  const [authorId, setAuthorId] = useState('')

  const selectedPeriod =
    periods.find((period) => period.start === periodStart) ?? periods[0]

  // Même clé que dans ExpenseForm : les enveloppes déjà chargées sont réutilisées
  const categories = useQuery({
    queryKey: ['categories', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .eq('household_id', householdId)
        .order('name')
      if (error) throw error
      return data
    },
  })

  const members = useQuery({
    queryKey: ['members', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('members')
        .select('user_id, profile:profiles(display_name)')
        .eq('household_id', householdId)
        .overrideTypes<Member[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  // La clé commence par ['expenses', householdId] : un ajout, une modification
  // ou une suppression de dépense rafraîchit aussi l'historique
  const expenses = useQuery({
    queryKey: [
      'expenses',
      householdId,
      'history',
      selectedPeriod.start,
      categoryId,
      authorId,
    ],
    queryFn: async () => {
      let query = supabase
        .from('expenses')
        .select(EXPENSE_COLUMNS)
        .eq('household_id', householdId)
        .gte('spent_on', selectedPeriod.start)
        .lte('spent_on', selectedPeriod.end)

      if (categoryId !== '') {
        query = query.eq('category_id', categoryId)
      }
      if (authorId !== '') {
        query = query.eq('created_by', authorId)
      }

      const { data, error } = await query
        .order('spent_on', { ascending: false })
        .order('created_at', { ascending: false })
        .overrideTypes<Expense[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  // La période en cours s'appelle simplement « Période en cours »
  function getPeriodLabel(period: PastPeriod, index: number): string {
    if (index === 0) {
      return 'Période en cours'
    }
    return `Du ${formatShortDay(period.start)} au ${formatShortDay(period.end)}`
  }

  return (
    <>
      {/* Les filtres en pastilles, sur une ligne qui défile si elle déborde.
          Une ligne qui défile coupe ce qui dépasse : py-1 laisse la place au contour
          de focus des pastilles (mt-3 au lieu de mt-4 compense, rien ne bouge). */}
      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-1">
        <FilterChip
          label="Période"
          value={selectedPeriod.start}
          isActive={true}
          onChange={setPeriodStart}
        >
          {periods.map((period, index) => (
            <option key={period.start} value={period.start}>
              {getPeriodLabel(period, index)}
            </option>
          ))}
        </FilterChip>

        <FilterChip
          label="Enveloppe"
          value={categoryId}
          isActive={categoryId !== ''}
          onChange={setCategoryId}
        >
          <option value="">Toutes les enveloppes</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </FilterChip>

        <FilterChip
          label="Personne"
          value={authorId}
          isActive={authorId !== ''}
          onChange={setAuthorId}
        >
          <option value="">Tout le monde</option>
          {members.data?.map((member) => (
            <option key={member.user_id} value={member.user_id}>
              {member.profile.display_name}
            </option>
          ))}
        </FilterChip>
      </div>

      {categories.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de charger les enveloppes : {categories.error.message}
        </p>
      )}
      {members.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de charger les membres : {members.error.message}
        </p>
      )}
      {expenses.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          Impossible de charger les dépenses : {expenses.error.message}
        </p>
      )}

      {expenses.isSuccess && (
        <ExpenseDays
          householdId={householdId}
          userId={userId}
          isManager={isManager}
          expenses={expenses.data}
        />
      )}
    </>
  )
}

type ExpenseDaysProps = {
  householdId: string
  userId: string
  isManager: boolean
  expenses: Expense[]
}

/** Le total des dépenses filtrées, puis une carte par jour */
function ExpenseDays({ householdId, userId, isManager, expenses }: ExpenseDaysProps) {
  if (expenses.length === 0) {
    return <p className="mt-6 text-muted">Aucune dépense pour ces filtres.</p>
  }

  const totalCents = sumCents(expenses.map((expense) => expense.amount_cents))
  const expenseCountLabel =
    expenses.length === 1 ? '1 dépense' : `${expenses.length} dépenses`

  return (
    <>
      <p className="mt-5 flex items-baseline justify-between gap-3">
        <span className="text-muted">{expenseCountLabel}</span>
        <span className="font-title text-[28px]">{formatEuros(totalCents)}</span>
      </p>

      {groupExpensesByDay(expenses).map((expenseDay) => (
        <section key={expenseDay.day} className="mt-5">
          <h2 className="mb-1.5 flex items-baseline justify-between gap-3">
            {/* first-letter:uppercase : « vendredi » s'affiche « Vendredi » */}
            <span className="block font-title text-lg first-letter:uppercase">
              {formatLongDay(expenseDay.day)}
            </span>
            <span className="text-sm text-muted">
              {formatEuros(expenseDay.totalCents)}
            </span>
          </h2>

          <ul className="divide-y divide-line rounded-lg border border-line bg-surface px-4">
            {expenseDay.expenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                householdId={householdId}
                expense={expense}
                canChange={isManager || expense.created_by === userId}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

type FilterChipProps = {
  /** Lu par les lecteurs d'écran : la pastille n'affiche que la valeur choisie */
  label: string
  value: string
  /** Vrai quand le filtre réduit la liste : la pastille passe en vert */
  isActive: boolean
  onChange: (value: string) => void
  children: ReactNode
}

/** Un filtre en forme de pastille : un vrai menu déroulant, habillé */
function FilterChip({ label, value, isActive, onChange, children }: FilterChipProps) {
  let colorClasses = 'border-line bg-surface text-ink'
  if (isActive) {
    colorClasses = 'border-transparent bg-brand-soft text-brand'
  }

  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-9.5 appearance-none rounded-full border pr-8 pl-3.5 text-sm font-semibold ${colorClasses}`}
      >
        {children}
      </select>
      <CaretDownIcon
        size={14}
        weight="bold"
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 ${isActive ? 'text-brand' : 'text-muted'}`}
      />
    </label>
  )
}
