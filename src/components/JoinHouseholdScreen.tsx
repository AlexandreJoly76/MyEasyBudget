import { useState, type SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// [1, 2, 3, …, 31]
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1)

export function JoinHouseholdScreen() {
  return (
    <main className="mx-auto flex max-w-md flex-col px-5 pt-14 pb-4">
      <p className="text-sm font-medium text-muted">Bienvenue</p>
      <h1 className="mt-0.5 font-title text-[30px] leading-tight">Rejoins ton foyer</h1>

      <JoinForm />

      <div className="mt-6 mb-1 flex items-center gap-3 text-[15px] text-muted">
        <span className="h-px flex-1 bg-line" />
        ou
        <span className="h-px flex-1 bg-line" />
      </div>

      <CreateForm />

      <p className="mt-5 text-center text-[13px] text-muted">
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
      className="relative mt-3.5 flex flex-col gap-3 overflow-hidden rounded-lg border border-line bg-surface px-4.5 pt-13.5 pb-4.5"
    >
      {/* Le rabat de l'enveloppe, en haut de la carte */}
      <svg
        viewBox="0 0 352 44"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-11 w-full text-brand-soft"
      >
        <path d="M0 0h352L176 36z" fill="currentColor" />
      </svg>

      <div>
        <h2 className="font-semibold">J'ai un code d'invitation</h2>
        <p className="text-sm text-muted">Demande-le au gestionnaire du foyer.</p>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">Code</span>
        <input
          type="text"
          required
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="K7M-42Q"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="h-15 rounded-lg border border-line bg-background text-center font-title text-2xl tracking-[.12em]"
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
        className="mt-1 h-13.5 rounded-lg bg-brand font-bold text-on-brand disabled:opacity-60"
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
      className="mt-3.5 flex flex-col gap-3.5 rounded-lg border border-line bg-surface p-4"
    >
      <div>
        <h2 className="font-semibold">Créer un nouveau foyer</h2>
        <p className="text-sm text-muted">Tu en deviendras le gestionnaire.</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">Nom du foyer</span>
        <input
          type="text"
          required
          maxLength={60}
          placeholder="La maison"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-13 rounded-lg border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">
          La période commence le
        </span>
        <select
          value={referenceDay}
          onChange={(e) => setReferenceDay(Number(e.target.value))}
          className="h-13 rounded-lg border border-line bg-background px-4 text-base"
        >
          {DAYS.map((day) => (
            <option key={day} value={day}>
              {day} du mois
            </option>
          ))}
        </select>
        <span className="text-sm text-muted">Souvent le jour où tombe le salaire.</span>
      </label>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || name.trim() === ''}
        className="h-13.5 rounded-lg border-[1.5px] border-brand font-bold text-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : 'Créer le foyer'}
      </button>
    </form>
  )
}
