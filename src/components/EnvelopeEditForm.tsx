import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'
import { centsToEurosText } from '../lib/money'
import { budgetTextToCents, describeEnvelopeError } from '../lib/envelope'
import { ConfirmDialog } from './ConfirmDialog'
import { EnvelopeStylePicker } from './EnvelopeStylePicker'

type EnvelopeEditFormProps = {
  envelope: {
    id: string
    name: string
    budgetCents: number | null
    icon: string
    color: string
  }
  /** Appelée une fois l'enveloppe enregistrée ou supprimée */
  onChanged: () => Promise<void>
  onCancel: () => void
}

/** Le formulaire qui remplace une enveloppe de la liste pendant qu'on la modifie */
export function EnvelopeEditForm({
  envelope,
  onChanged,
  onCancel,
}: EnvelopeEditFormProps) {
  const [name, setName] = useState(envelope.name)
  const [budget, setBudget] = useState(
    envelope.budgetCents === null ? '' : centsToEurosText(envelope.budgetCents),
  )
  const [icon, setIcon] = useState(envelope.icon)
  const [color, setColor] = useState(envelope.color)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const budgetCents = budgetTextToCents(budget)
  const budgetIsValid = budgetCents === null || budgetCents > 0
  const canSubmit = name.trim() !== '' && budgetIsValid && !loading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase
      .from('categories')
      .update({ name: name.trim(), budget_cents: budgetCents, icon, color })
      .eq('id', envelope.id)

    setLoading(false)

    if (error) {
      setError(describeEnvelopeError(error))
      return
    }
    await onChanged()
  }

  async function deleteEnvelope() {
    setIsConfirmingDelete(false)
    setError('')
    const { error } = await supabase.from('categories').delete().eq('id', envelope.id)

    if (error) {
      setError(describeEnvelopeError(error))
      return
    }
    await onChanged()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">Nom</span>
        <input
          type="text"
          required
          maxLength={30}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-13 rounded-lg border border-line bg-background px-4 text-base"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-semibold text-muted">Budget par période</span>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Vide = pas de budget"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="h-13 rounded-lg border border-line bg-background px-4 text-base"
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

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-lg border border-line bg-background font-semibold"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={!canSubmit}
          className="h-12 rounded-lg bg-brand font-bold text-on-brand disabled:opacity-60"
        >
          {loading ? 'Patiente…' : 'Enregistrer'}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsConfirmingDelete(true)}
        className="py-2 text-sm font-semibold text-danger"
      >
        Supprimer l'enveloppe
      </button>

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Supprimer cette enveloppe ?"
          message={`« ${envelope.name} » disparaîtra de la liste et du formulaire de dépense.`}
          confirmLabel="Supprimer"
          onConfirm={deleteEnvelope}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </form>
  )
}
