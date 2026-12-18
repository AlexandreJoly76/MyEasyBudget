import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'
import { budgetTextToCents, describeEnvelopeError } from '../lib/envelope'
import { EnvelopeStylePicker } from './EnvelopeStylePicker'

type NewEnvelopeFormProps = {
  householdId: string
  /** Appelée une fois l'enveloppe créée */
  onCreated: () => Promise<void>
}

/** Le formulaire du gestionnaire pour créer une enveloppe, avec un budget facultatif */
export function NewEnvelopeForm({ householdId, onCreated }: NewEnvelopeFormProps) {
  const [name, setName] = useState('')
  const [budget, setBudget] = useState('')
  const [icon, setIcon] = useState('package')
  const [color, setColor] = useState('green')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const budgetCents = budgetTextToCents(budget)
  const budgetIsValid = budgetCents === null || budgetCents > 0
  const canSubmit = name.trim() !== '' && budgetIsValid && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.from('categories').insert({
      household_id: householdId,
      name: name.trim(),
      budget_cents: budgetCents,
      icon,
      color,
    })

    setLoading(false)

    if (error) {
      setError(describeEnvelopeError(error))
      return
    }
    setName('')
    setBudget('')
    setIcon('package')
    setColor('green')
    await onCreated()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
      <h3 className="font-semibold">Nouvelle enveloppe</h3>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Nom</span>
        <input
          type="text"
          required
          maxLength={30}
          placeholder="Vacances"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Budget par période</span>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Vide = pas de budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
        />
      </label>

      <EnvelopeStylePicker
        icon={icon}
        color={color}
        onIconChange={setIcon}
        onColorChange={setColor}
      />

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-13 rounded-2xl bg-brand font-bold text-on-brand disabled:opacity-60"
      >
        {loading ? 'Patiente…' : "Créer l'enveloppe"}
      </button>
    </form>
  )
}
