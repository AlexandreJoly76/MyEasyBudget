import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'

type NewPasswordScreenProps = {
  /** Appelée une fois le nouveau mot de passe enregistré */
  onDone: () => void
}

/** Affiché après un clic sur le lien « mot de passe oublié » reçu par mail */
export function NewPasswordScreen({ onDone }: NewPasswordScreenProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const passwordsMatch = password === confirmation
  const canSubmit = password.length >= 8 && passwordsMatch && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.updateUser({ password })

    setLoading(false)

    if (error) {
      if (error.code === 'same_password') {
        setError("Choisis un mot de passe différent de l'ancien.")
      } else {
        setError(error.message)
      }
      return
    }
    onDone()
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col px-6 pt-22 pb-7">
      <h1 className="font-title text-[32px] leading-tight font-bold tracking-tight">
        Nouveau mot de passe
      </h1>
      <p className="mt-1.5 text-muted">Choisis le mot de passe de ton compte.</p>

      <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Nouveau mot de passe</span>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="8 caractères minimum"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-13 rounded-[14px] border border-line bg-surface px-4 text-base"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Confirme le mot de passe</span>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className="h-13 rounded-[14px] border border-line bg-surface px-4 text-base"
          />
        </label>

        {confirmation !== '' && !passwordsMatch && (
          <p className="text-sm text-danger">Les deux mots de passe sont différents.</p>
        )}

        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-2 h-15 rounded-[20px] bg-brand text-lg font-bold text-on-brand disabled:opacity-60"
        >
          {loading ? 'Patiente…' : 'Enregistrer'}
        </button>
      </form>
    </main>
  )
}
