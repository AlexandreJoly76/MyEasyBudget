import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Link, Navigate, Route, Routes } from 'react-router'
import { supabase } from './lib/supabase'
import { getPeriod, listPastPeriods } from './lib/period'
import { formatShortDay } from './lib/day'
import { useMembership } from './hooks/useMembership'
import { LoginScreen } from './components/LoginScreen'
import { SavingsCard } from './components/SavingsCard'
import { JoinHouseholdScreen } from './components/JoinHouseholdScreen'
import { SalaryCard } from './components/SalaryCard'
import { SalaryReminder } from './components/SalaryReminder'
import { ClosureReminder } from './components/ClosureReminder'
import { ClosuresScreen } from './components/ClosuresScreen'
import { FixedChargesCard } from './components/FixedChargesCard'
import { InviteCard } from './components/InviteCard'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { EnvelopesCard } from './components/EnvelopesCard'
import { BottomNav } from './components/BottomNav'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (loading) return null
  if (!session) return <LoginScreen />
  return <AuthenticatedApp session={session} />
}

function AuthenticatedApp({ session }: { session: Session }) {
  const [today] = useState(() => new Date())
  const membership = useMembership(session.user.id)

  if (membership.isPending) return null

  if (membership.isError) {
    return (
      <main className="mx-auto max-w-md px-5 pt-12">
        <p role="alert" className="font-medium text-danger">
          Impossible de charger ton foyer : {membership.error.message}
        </p>
      </main>
    )
  }

  if (!membership.data) {
    return (
      <>
        <JoinHouseholdScreen />
        <div className="pb-7 text-center">
          <LogoutButton />
        </div>
      </>
    )
  }

  const householdId = membership.data.household_id
  const isManager = membership.data.role === 'manager'
  const roleLabel = isManager ? 'gestionnaire' : 'membre'
  const period = getPeriod(today, membership.data.household.reference_day)
  // Les périodes terminées depuis la création du foyer, à clôturer ou déjà clôturées
  const pastPeriods = listPastPeriods(
    membership.data.household.created_at.slice(0, 10),
    today,
    membership.data.household.reference_day,
  )

  return (
    <>
      <main className="mx-auto min-h-svh max-w-md px-5 pt-12 pb-32">
        <p className="text-sm font-medium text-muted">
          {formatShortDay(period.start)} – {formatShortDay(period.end)} ·{' '}
          {period.daysLeft} {period.daysLeft === 1 ? 'jour restant' : 'jours restants'}
        </p>
        <h1 className="font-title text-3xl font-bold tracking-tight">
          {membership.data.household.name}
        </h1>

        <Routes>
          <Route
            path="/"
            element={
              <>
                {isManager && (
                  <ClosureReminder householdId={householdId} pastPeriods={pastPeriods} />
                )}
                <SalaryReminder
                  userId={session.user.id}
                  periodStart={period.start}
                  previousPeriodStart={period.previousStart}
                />
                <SavingsCard
                  householdId={householdId}
                  periodStart={period.start}
                  periodEnd={period.end}
                />
                <ExpenseList
                  householdId={householdId}
                  userId={session.user.id}
                  isManager={isManager}
                />
              </>
            }
          />
          <Route
            path="/ajouter"
            element={<ExpenseForm householdId={householdId} isManager={isManager} />}
          />
          <Route
            path="/enveloppes"
            element={
              <EnvelopesCard
                householdId={householdId}
                periodStart={period.start}
                periodEnd={period.end}
                isManager={isManager}
              />
            }
          />
          <Route
            path="/epargne"
            element={
              <>
                <Link
                  to="/cloture"
                  className="mt-6 flex min-h-14 flex-col justify-center rounded-2xl border border-line bg-surface px-4 py-3"
                >
                  <span className="font-bold">Clôturer ou modifier une période ›</span>
                  <span className="text-sm text-muted">
                    Change les chiffres ou le montant épargné d'une période terminée
                  </span>
                </Link>
                <p className="mt-6 text-muted">
                  L'historique de l'épargne arrive bientôt.
                </p>
              </>
            }
          />
          <Route
            path="/foyer"
            element={
              <>
                <SalaryCard
                  householdId={householdId}
                  userId={session.user.id}
                  periodStart={period.start}
                  previousPeriodStart={period.previousStart}
                />
                <FixedChargesCard householdId={householdId} isManager={isManager} />
                {isManager && <InviteCard />}

                <p className="mt-6 text-sm text-muted">
                  Connecté : {session.user.email} · {roleLabel}
                </p>
                <LogoutButton />
              </>
            }
          />
          <Route
            path="/cloture"
            element={
              <ClosuresScreen
                householdId={householdId}
                isManager={isManager}
                pastPeriods={pastPeriods}
              />
            }
          />
          {/* Une adresse inconnue ramène à l'accueil */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <BottomNav />
    </>
  )
}

function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => supabase.auth.signOut()}
      className="mt-2 text-sm font-bold text-brand"
    >
      Se déconnecter
    </button>
  )
}

export default App
