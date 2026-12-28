import { useState, type SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { CaretRightIcon, KeyIcon, SignOutIcon } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { useProfile } from '../hooks/useProfile'
import { DISPLAY_NAME_MAX_LENGTH, cleanDisplayName } from '../lib/profile'
import { Avatar } from './Avatar'
import { ChangePasswordForm } from './ChangePasswordForm'
import { ProfilePhotoPicker } from './ProfilePhotoPicker'
import { ThemePicker } from './ThemePicker'

type ProfileScreenProps = {
  userId: string
  email: string
  roleLabel: string
}

export function ProfileScreen({ userId, email, roleLabel }: ProfileScreenProps) {
  const profile = useProfile(userId)
  // Le formulaire de mot de passe reste rangé tant qu'on ne le demande pas
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  if (profile.isPending) return null

  if (profile.isError) {
    return (
      <p role="alert" className="mt-6 text-sm font-medium text-danger">
        Impossible de charger ton profil : {profile.error.message}
      </p>
    )
  }

  const displayName = profile.data.display_name

  return (
    <>
      <section className="mt-1 flex items-center gap-4">
        <Avatar
          displayName={displayName}
          photo={profile.data.photo}
          sizeClasses="size-18 text-[34px]"
        />
        <div>
          <p className="text-lg font-semibold">{displayName}</p>
          <p className="text-muted first-letter:uppercase">{roleLabel} du foyer</p>
          <ProfilePhotoPicker userId={userId} hasPhoto={profile.data.photo !== null} />
        </div>
      </section>

      <DisplayNameForm userId={userId} currentName={displayName} />

      <h2 className="mt-6 mb-1.5 font-title text-[22px]">Mon compte</h2>
      <section className="divide-y divide-line rounded-lg border border-line bg-surface px-4">
        <div className="flex justify-between gap-3 py-3">
          <span className="text-muted">Adresse mail</span>
          <span className="truncate font-semibold">{email}</span>
        </div>
        <button
          type="button"
          aria-expanded={isChangingPassword}
          onClick={() => setIsChangingPassword(!isChangingPassword)}
          className="flex w-full items-center gap-3 py-3.5 text-left"
        >
          <KeyIcon size={20} className="text-brand" />
          <span className="flex-1 font-semibold">Changer mon mot de passe</span>
          <CaretRightIcon
            size={18}
            className={`text-muted ${isChangingPassword ? 'rotate-90' : ''}`}
          />
        </button>
      </section>

      {isChangingPassword && <ChangePasswordForm email={email} />}

      <h2 className="mt-6 mb-1.5 font-title text-[22px]">Apparence</h2>
      <ThemePicker />

      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="mt-5.5 flex h-13 w-full items-center justify-center gap-2 rounded-lg border border-line font-bold text-danger"
      >
        <SignOutIcon size={20} />
        Se déconnecter
      </button>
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
      className="mt-5 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div>
        <h2 className="font-semibold">Mon pseudo</h2>
        <p className="text-sm text-muted">
          Les autres membres du foyer le voient sur tes dépenses.
        </p>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">Pseudo</span>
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
          className="h-13 rounded-lg border border-line bg-background px-4 text-base"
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
        className="h-13 rounded-lg border-[1.5px] border-brand font-bold text-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Enregistrer mon pseudo'}
      </button>
    </form>
  )
}
