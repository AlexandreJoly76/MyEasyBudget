import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { supabase } from './lib/supabase'
import { getPeriod, listPastPeriods } from './lib/period'
import { getScreenTitle } from './lib/screens'
import { formatShortDay } from './lib/day'
import { canManage, getRoleLabel } from './lib/roles'
import { useMembership } from './hooks/useMembership'
import { useRealtimeRefresh } from './hooks/useRealtimeRefresh'
import { LoginScreen } from './components/LoginScreen'
import { NewPasswordScreen } from './components/NewPasswordScreen'
import { SavingsCard } from './components/SavingsCard'
import { JoinHouseholdScreen } from './components/JoinHouseholdScreen'
import { SalaryCard } from './components/SalaryCard'
import { SalaryReminder } from './components/SalaryReminder'
import { ClosureReminder } from './components/ClosureReminder'
import { ClosuresScreen } from './components/ClosuresScreen'
import { FixedChargesCard } from './components/FixedChargesCard'
import { InviteCard } from './components/InviteCard'
import { MembersCard } from './components/MembersCard'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseList } from './components/ExpenseList'
import { EnvelopesSummary } from './components/EnvelopesSummary'
import { ExpenseHistory } from './components/ExpenseHistory'
import { EnvelopesCard } from './components/EnvelopesCard'
import { SavingsAccount } from './components/SavingsAccount'
import { BottomNav } from './components/BottomNav'
import { LogoutButton } from './components/LogoutButton'
import { ProfileButton } from './components/ProfileButton'
import { ProfileScreen } from './components/ProfileScreen'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      // Le lien « mot de passe oublié » connecte la personne :
      // elle doit d'abord choisir un nouveau mot de passe
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveringPassword(true)
      }
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (loading) return null
  if (!session) return <LoginScreen />
  if (isRecoveringPassword) {
    return <NewPasswordScreen onDone={() => setIsRecoveringPassword(false)} />
  }
  return <AuthenticatedApp session={session} />
}

function AuthenticatedApp({ session }: { session: Session }) {
  const [today] = useState(() => new Date())
  const membership = useMembership(session.user.id)
  const location = useLocation()
  // Avant les « return » ci-dessous : un hook doit être appelé à chaque affichage
  useRealtimeRefresh(membership.data?.household_id)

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
  const role = membership.data.role
  // isManager : « peut gérer le foyer », vrai aussi pour un co-gestionnaire
  const isManager = canManage(role)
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
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted">
              {formatShortDay(period.start)} – {formatShortDay(period.end)}
            </p>
            <h1 className="font-title text-3xl tracking-tight">
              {getScreenTitle(location.pathname, membership.data.household.name)}
            </h1>
          </div>
          {/* Pas de bouton profil pendant la saisie d'une dépense, comme sur la maquette */}
          {/* Pas de rond de profil sur la saisie d'une dépense, ni sur le profil lui-même */}
          {location.pathname !== '/ajouter' && location.pathname !== '/profil' && (
            <ProfileButton userId={session.user.id} />
          )}
        </div>

        <Routes>
          <Route
            path="/"
            element={
              <>
                <SavingsCard
                  householdId={householdId}
                  periodStart={period.start}
                  periodEnd={period.end}
                  daysLeft={period.daysLeft}
                />
                {/* Les rappels, regroupés dans une liste.
                    empty:hidden cache le cadre quand aucun rappel ne s'affiche */}
                <section
                  aria-label="À faire"
                  className="mt-4 divide-y divide-line rounded-lg border border-line bg-surface px-4 empty:hidden"
                >
                  {isManager && (
                    <ClosureReminder
                      householdId={householdId}
                      pastPeriods={pastPeriods}
                    />
                  )}
                  <SalaryReminder
                    userId={session.user.id}
                    periodStart={period.start}
                    previousPeriodStart={period.previousStart}
                  />
                </section>
                <EnvelopesSummary
                  householdId={householdId}
                  periodStart={period.start}
                  periodEnd={period.end}
                />
                <ExpenseList householdId={householdId} />
              </>
            }
          />
          <Route
            path="/historique"
            element={
              <ExpenseHistory
                householdId={householdId}
                userId={session.user.id}
                isManager={isManager}
                periods={[{ start: period.start, end: period.end }, ...pastPeriods]}
              />
            }
          />
          <Route
            path="/ajouter"
            element={
              <ExpenseForm
                householdId={householdId}
                isManager={isManager}
                periodStart={period.start}
                periodEnd={period.end}
              />
            }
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
            element={<SavingsAccount householdId={householdId} isManager={isManager} />}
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
                <MembersCard
                  householdId={householdId}
                  userId={session.user.id}
                  isMainManager={role === 'manager'}
                />
                {isManager && <InviteCard />}
              </>
            }
          />
          <Route
            path="/profil"
            element={
              <ProfileScreen
                userId={session.user.id}
                email={session.user.email ?? ''}
                roleLabel={getRoleLabel(role)}
              />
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

export default App
