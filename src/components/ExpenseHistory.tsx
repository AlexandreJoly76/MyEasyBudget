import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { formatEuros } from '../lib/money'
import { formatDayWithWeekday, formatShortDay } from '../lib/day'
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

  return (
    <>
      <h2 className="mt-6 font-title text-2xl font-bold">Historique</h2>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Période</span>
          <select
            value={selectedPeriod.start}
            onChange={(e) => setPeriodStart(e.target.value)}
            className="h-13 rounded-[14px] border border-line bg-surface px-4 text-base"
          >
            {periods.map((period, index) => {
              let label = `Du ${formatShortDay(period.start)} au ${formatShortDay(period.end)}`
              if (index === 0) {
                label += ' (en cours)'
              }
              return (
                <option key={period.start} value={period.start}>
                  {label}
                </option>
              )
            })}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Enveloppe</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-surface px-3 text-base"
            >
              <option value="">Toutes</option>
              {categories.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Personne</span>
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-surface px-3 text-base"
            >
              <option value="">Tout le monde</option>
              {members.data?.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.profile.display_name}
                </option>
              ))}
            </select>
          </label>
        </div>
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
      <p className="mt-6 flex items-baseline justify-between gap-3">
        <span className="text-muted">{expenseCountLabel}</span>
        <span className="font-title text-2xl font-bold">{formatEuros(totalCents)}</span>
      </p>

      {groupExpensesByDay(expenses).map((expenseDay) => (
        <section
          key={expenseDay.day}
          className="mt-4 rounded-3xl border border-line bg-surface p-5"
        >
          <h3 className="flex justify-between gap-3 font-semibold">
            <span>{formatDayWithWeekday(expenseDay.day)}</span>
            <span className="text-muted">{formatEuros(expenseDay.totalCents)}</span>
          </h3>

          <ul className="divide-y divide-line">
            {expenseDay.expenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                householdId={householdId}
                expense={expense}
                canChange={isManager || expense.created_by === userId}
                showDay={false}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
