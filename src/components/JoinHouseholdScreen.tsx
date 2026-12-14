import { useState, type SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// [1, 2, 3, …, 31]
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

export function JoinHouseholdScreen() {
  return (
    <main className="mx-auto flex max-w-md flex-col px-6 pt-12 pb-7">
      <p className="text-sm font-medium text-muted">Bienvenue</p>
      <h1 className="font-title text-3xl font-bold tracking-tight">Rejoins ton foyer</h1>

      <JoinForm />
      <p className="my-4 text-center text-sm font-medium text-muted">ou</p>
      <CreateForm />

      <p className="mt-6 text-center text-[13px] text-muted">
        Pour l'instant, on ne peut appartenir qu'à un seul foyer.
      </p>
    </main>
  )
}

function JoinForm() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const queryClient = useQueryClient()

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.rpc('join_household', { p_code: code })

    if (error) {
      setError(error.message)
    } else {
      // Le foyer a changé : on recharge l'appartenance pour afficher l'accueil
      await queryClient.invalidateQueries({ queryKey: ['membership'] })
    }
    setLoading(false)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5"
    >
      <label className="flex flex-col gap-3">
        <span className="font-semibold">J'ai un code d'invitation</span>
        <input
          type="text"
          required
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="K7M-42Q"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="h-15 rounded-[14px] border border-line bg-background text-center font-title text-2xl font-bold tracking-widest"
        />
      </label>
      <p className="text-center text-[13px] text-muted">
        Demande-le au gestionnaire du foyer
      </p>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Rejoindre le foyer'}
      </button>
    </form>
  )
}

function CreateForm() {
  const [name, setName] = useState('')
  const [referenceDay, setReferenceDay] = useState(5)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const queryClient = useQueryClient()

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.rpc('create_household', {
      p_name: name,
      p_reference_day: referenceDay,
    })

    if (error) {
      setError(error.message)
    } else {
      // Le foyer a changé : on recharge l'appartenance pour afficher l'accueil
      await queryClient.invalidateQueries({ queryKey: ['membership'] })
    }
    setLoading(false)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-5"
    >
      <h2 className="font-semibold">Créer un nouveau foyer</h2>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Nom du foyer</span>
        <input
          type="text"
          required
          maxLength={60}
          placeholder="Ex. : Maison"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">La période commence le</span>
        <select
          value={referenceDay}
          onChange={(e) => setReferenceDay(Number(e.target.value))}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        >
          {DAYS.map((day) => (
            <option key={day} value={day}>
              {day} du mois
            </option>
          ))}
        </select>
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || name.trim() === ''}
        className="h-13 rounded-2xl border-2 border-brand font-bold text-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Créer et devenir gestionnaire'}
      </button>
    </form>
  )
}
