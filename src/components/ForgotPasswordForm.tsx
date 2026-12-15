import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'

type ForgotPasswordFormProps = {
  /** L'email déjà tapé dans le formulaire de connexion, pour ne pas le retaper */
  initialEmail: string
  onBack: () => void
}

/** Demande un lien par mail pour choisir un nouveau mot de passe */
export function ForgotPasswordForm({ initialEmail, onBack }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState(initialEmail)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSent, setIsSent] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    // Le lien du mail ramène sur l'appli, qui affiche alors NewPasswordScreen
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setIsSent(true)
  }

  return (
    <div className="mt-7">
      <h2 className="font-title text-xl font-bold">Mot de passe oublié</h2>

      {isSent ? (
        <p role="status" className="mt-3 font-medium text-brand">
          Si un compte existe pour {email}, tu vas recevoir un mail avec un lien pour
          choisir un nouveau mot de passe.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3.5">
          <p className="text-muted">
            Indique ton email : on t'envoie un lien pour choisir un nouveau mot de passe.
          </p>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="prenom@exemple.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-13 rounded-[14px] border border-line bg-surface px-4 text-base"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-15 rounded-[20px] bg-brand text-lg font-bold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Patiente…' : 'Recevoir le lien'}
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={onBack}
        className="mt-4 py-2 text-sm font-bold text-brand"
      >
        ‹ Retour à la connexion
      </button>
    </div>
  )
}
