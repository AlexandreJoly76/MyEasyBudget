import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { getPeriod } from './lib/period'
import { useMembership } from './hooks/useMembership'
import { LoginScreen } from './components/LoginScreen'
import { SavingsCard } from './components/SavingsCard'
import { JoinHouseholdScreen } from './components/JoinHouseholdScreen'
import { SalaryCard } from './components/SalaryCard'
import { FixedChargesCard } from './components/FixedChargesCard'
import { InviteCard } from './components/InviteCard'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { EnvelopesCard } from './components/EnvelopesCard'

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

  const isManager = membership.data.role === 'manager'
  const roleLabel = isManager ? 'gestionnaire' : 'membre'
  const period = getPeriod(today, membership.data.household.reference_day)

  return (
    <main className="mx-auto min-h-svh max-w-md px-5 pt-12">
      <p className="text-sm font-medium text-muted">
        {formatShortDay(period.start)} – {formatShortDay(period.end)} · {period.daysLeft}{' '}
        {period.daysLeft === 1 ? 'jour restant' : 'jours restants'}
      </p>
      <h1 className="font-title text-3xl font-bold tracking-tight">
        {membership.data.household.name}
      </h1>
      <SavingsCard
        householdId={membership.data.household_id}
        periodStart={period.start}
        periodEnd={period.end}
      />
      <ExpenseForm householdId={membership.data.household_id} isManager={isManager} />
      <EnvelopesCard
        householdId={membership.data.household_id}
        periodStart={period.start}
        periodEnd={period.end}
        isManager={isManager}
      />
      <ExpenseList
        householdId={membership.data.household_id}
        userId={session.user.id}
        isManager={isManager}
      />
      <SalaryCard
        householdId={membership.data.household_id}
        userId={session.user.id}
        periodStart={period.start}
        previousPeriodStart={period.previousStart}
      />
      <FixedChargesCard
        householdId={membership.data.household_id}
        isManager={isManager}
      />
      {isManager && <InviteCard />}

      <p className="mt-6 text-sm text-muted">
        Connecté : {session.user.email} · {roleLabel}
      </p>
      <LogoutButton />
    </main>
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

/** "2026-12-05" → "5 déc." */
function formatShortDay(day: string): string {
  return new Date(day).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export default App
