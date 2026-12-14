import { useState, type SubmitEvent } from 'react'
import { useCreateHousehold, useJoinHousehold } from '../hooks/useHouseholdActions'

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
  const joinHousehold = useJoinHousehold()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    joinHousehold.mutate(code)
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

      {joinHousehold.isError && (
        <p role="alert" className="text-sm font-medium text-danger">
          {joinHousehold.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={joinHousehold.isPending}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {joinHousehold.isPending ? 'Patiente…' : 'Rejoindre le foyer'}
      </button>
    </form>
  )
}

function CreateForm() {
  const [name, setName] = useState('')
  const [referenceDay, setReferenceDay] = useState(5)
  const createHousehold = useCreateHousehold()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    createHousehold.mutate({ name, referenceDay })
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

      {createHousehold.isError && (
        <p role="alert" className="text-sm font-medium text-danger">
          {createHousehold.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={createHousehold.isPending || name.trim() === ''}
        className="h-13 rounded-2xl border-2 border-brand font-bold text-brand disabled:opacity-60"
      >
        {createHousehold.isPending ? 'Patiente…' : 'Créer et devenir gestionnaire'}
      </button>
    </form>
  )
}
