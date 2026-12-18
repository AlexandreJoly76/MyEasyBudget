import { useState, type SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useProfile } from '../hooks/useProfile'
import { DISPLAY_NAME_MAX_LENGTH, cleanDisplayName } from '../lib/profile'
import { ChangePasswordForm } from './ChangePasswordForm'
import { LogoutButton } from './LogoutButton'

type ProfileScreenProps = {
  userId: string
  email: string
  roleLabel: string
}

export function ProfileScreen({ userId, email, roleLabel }: ProfileScreenProps) {
  const profile = useProfile(userId)

  if (profile.isPending) return null

  if (profile.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger ton profil : {profile.error.message}
      </p>
    )
  }

  return (
    <>
      <h2 className="mt-6 font-title text-2xl font-bold">Mon profil</h2>

      <DisplayNameForm userId={userId} currentName={profile.data.display_name} />

      <section className="mt-6 rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-semibold">Mon compte</h2>
        <dl className="mt-3 divide-y divide-line">
          <div className="flex justify-between gap-3 py-3">
            <dt className="text-muted">Adresse mail</dt>
            <dd className="truncate font-medium">{email}</dd>
          </div>
          <div className="flex justify-between gap-3 py-3">
            <dt className="text-muted">Rôle dans le foyer</dt>
            <dd className="font-medium">{roleLabel}</dd>
          </div>
        </dl>
      </section>

      <ChangePasswordForm email={email} />

      <div className="mt-6 text-center">
        <LogoutButton />
      </div>
    </>
  )
}

type DisplayNameFormProps = {
  userId: string
  currentName: string
}

/** Choisir son pseudo : c'est lui qu'on voit sur les dépenses et les salaires */
function DisplayNameForm({ userId, currentName }: DisplayNameFormProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(currentName)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const cleanedName = cleanDisplayName(name)
  const canSubmit = cleanedName !== '' && cleanedName !== currentName && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSaved(false)

    // .select('id') : si la RLS refuse, la ligne n'est pas modifiée et la liste est vide
    const { data, error } = await supabase
      .from('profiles')
      .update({ display_name: cleanedName })
      .eq('id', userId)
      .select('id')

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    if (data.length === 0) {
      setError("Ton pseudo n'a pas pu être enregistré.")
      return
    }
    setName(cleanedName)
    setSaved(true)
    // Le pseudo s'affiche partout (dépenses, salaires, filtres) : on recharge tout
    await queryClient.invalidateQueries()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5"
    >
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">Mon pseudo</span>
        <span className="text-sm text-muted">
          Les autres membres du foyer le voient sur tes dépenses.
        </span>
        <input
          type="text"
          required
          maxLength={DISPLAY_NAME_MAX_LENGTH}
          autoComplete="nickname"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setSaved(false)
          }}
          className="mt-1 h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-brand">
          Pseudo enregistré.
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Enregistrer mon pseudo'}
      </button>
    </form>
  )
}
