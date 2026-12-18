import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'

/** Changer son mot de passe quand on est connecté */
export function ChangePasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const passwordsMatch = newPassword === confirmation
  const canSubmit =
    currentPassword !== '' && newPassword.length >= 8 && passwordsMatch && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSaved(false)

    // On vérifie d'abord le mot de passe actuel : quelqu'un qui trouve
    // le téléphone déverrouillé ne doit pas pouvoir le changer
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    })

    if (signInError) {
      setLoading(false)
      if (signInError.code === 'invalid_credentials') {
        setError('Ton mot de passe actuel est incorrect.')
      } else {
        setError(signInError.message)
      }
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    })

    setLoading(false)

    if (updateError) {
      if (updateError.code === 'same_password') {
        setError("Choisis un mot de passe différent de l'ancien.")
      } else {
        setError(updateError.message)
      }
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmation('')
    setSaved(true)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5"
    >
      <h2 className="font-semibold">Changer mon mot de passe</h2>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Mot de passe actuel</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Nouveau mot de passe</span>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="8 caractères minimum"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Confirme le nouveau mot de passe</span>
        <input
          type="password"
          required
          autoComplete="new-password"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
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
      {saved && (
        <p role="status" className="text-sm font-medium text-brand">
          Mot de passe modifié.
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Changer mon mot de passe'}
      </button>
    </form>
  )
}
