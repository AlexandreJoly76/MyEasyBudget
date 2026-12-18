import { useState, type SubmitEvent } from 'react'
import { HouseIcon } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { ForgotPasswordForm } from './ForgotPasswordForm'

type Mode = 'signIn' | 'signUp'

function tabClass(active: boolean) {
  return `h-11 flex-1 rounded-lg text-[15px] font-semibold ${
    active ? 'bg-surface text-ink shadow-sm' : 'text-muted'
  }`
}

export function LoginScreen() {
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isForgotPassword, setIsForgotPassword] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setInfo(null)

    const { data, error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            // Le lien du mail de confirmation ramène sur l'appli d'où l'on s'inscrit
            // (localhost en développement, Vercel en ligne), pas sur la « Site URL »
            options: { emailRedirectTo: window.location.origin },
          })

    setLoading(false)

    if (error) {
      setError(
        error.code === 'invalid_credentials'
          ? 'Email ou mot de passe incorrect.'
          : error.message,
      )
      return
    }

    if (mode === 'signUp' && !data.session) {
      setInfo('Compte créé ! Clique sur le lien reçu par mail pour le confirmer.')
    }
  }

  let submitLabel = 'Créer mon compte'
  if (loading) {
    submitLabel = 'Patiente…'
  } else if (mode === 'signIn') {
    submitLabel = 'Se connecter'
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col px-5 pt-16 pb-7">
      {/* La grande enveloppe d'accueil, avec son timbre en pointillés */}
      <section className="relative h-50 overflow-hidden rounded-lg bg-hero text-on-hero">
        <svg
          viewBox="0 0 350 200"
          preserveAspectRatio="none"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
          className="absolute inset-0 size-full"
        >
          <path
            d="M0 0 175 112 350 0"
            strokeOpacity=".2"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 200 140 92M350 200 210 92"
            strokeOpacity=".1"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          aria-hidden="true"
          className="absolute top-4 right-4 flex h-18 w-15 rotate-4 items-center justify-center rounded border-2 border-dashed border-stamp text-stamp"
        >
          <HouseIcon size={30} />
        </div>
        <div className="absolute bottom-5 left-5.5">
          <h1 className="font-title text-[32px] leading-tight">MyEasyBudget</h1>
          <p className="mt-1.5 text-[15px] text-hero-muted">
            Le budget de la maison, à plusieurs.
          </p>
        </div>
      </section>

      {isForgotPassword ? (
        <ForgotPasswordForm
          initialEmail={email}
          onBack={() => setIsForgotPassword(false)}
        />
      ) : (
        <>
          <div className="mt-6 flex gap-1 rounded-lg bg-line p-1">
            <button
              type="button"
              aria-pressed={mode === 'signIn'}
              onClick={() => setMode('signIn')}
              className={tabClass(mode === 'signIn')}
            >
              Se connecter
            </button>
            <button
              type="button"
              aria-pressed={mode === 'signUp'}
              onClick={() => setMode('signUp')}
              className={tabClass(mode === 'signUp')}
            >
              Créer un compte
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold text-muted">Adresse mail</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="prenom@exemple.fr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-13 rounded-lg border border-line bg-surface px-4 text-base"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold text-muted">Mot de passe</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                placeholder="8 caractères minimum"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-13 rounded-lg border border-line bg-surface px-4 text-base"
              />
            </label>

            {mode === 'signIn' && (
              <button
                type="button"
                onClick={() => setIsForgotPassword(true)}
                className="self-start py-1 text-[15px] font-semibold text-brand"
              >
                Mot de passe oublié ?
              </button>
            )}

            {error && (
              <p role="alert" className="text-sm font-medium text-danger">
                {error}
              </p>
            )}
            {info && (
              <p role="status" className="text-sm font-medium text-brand">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 h-13.5 rounded-lg bg-brand font-bold text-on-brand disabled:opacity-60"
            >
              {submitLabel}
            </button>
          </form>
        </>
      )}

      <p className="mt-auto pt-6 text-center text-sm text-muted">
        Tes données ne sont visibles que par les membres de ton foyer.
      </p>
    </main>
  )
}
