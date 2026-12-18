import { useState, type SubmitEvent } from 'react'
import { supabase } from '../lib/supabase'
import { budgetTextToCents, describeEnvelopeError } from '../lib/envelope'
import { getEnvelopeColorClasses } from '../lib/envelopeStyle'
import { formatEuros } from '../lib/money'
import { EnvelopeIconDrawing } from './EnvelopeIcon'
import { EnvelopeStylePicker } from './EnvelopeStylePicker'

type NewEnvelopeFormProps = {
  householdId: string
  /** Appelée une fois l'enveloppe créée */
  onCreated: () => Promise<void>
  onCancel: () => void
}

/** Le formulaire du gestionnaire pour créer une enveloppe, avec un budget facultatif */
export function NewEnvelopeForm({
  householdId,
  onCreated,
  onCancel,
}: NewEnvelopeFormProps) {
  const [name, setName] = useState('')
  const [budget, setBudget] = useState('')
  const [icon, setIcon] = useState('package')
  const [color, setColor] = useState('green')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const budgetCents = budgetTextToCents(budget)
  const budgetIsValid = budgetCents === null || budgetCents > 0
  const canSubmit = name.trim() !== '' && budgetIsValid && !loading

  // Le bouton dit exactement ce qui va être créé
  let submitLabel = "Créer l'enveloppe"
  if (loading) {
    submitLabel = 'Patiente…'
  } else if (name.trim() !== '') {
    submitLabel = `Créer l'enveloppe ${name.trim()}`
  }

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
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-3.5 border-b border-line bg-background p-3.5">
        <EnvelopePreview
          name={name}
          budgetCents={budgetCents}
          icon={icon}
          color={color}
        />
        <div>
          <p className="font-semibold">Aperçu</p>
          <p className="text-sm text-muted">
            Ton enveloppe change à chaque choix, avant même de la créer.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <h2 className="font-title text-[22px]">Nouvelle enveloppe</h2>

        <label className="flex flex-col gap-1.5">
          <span className="text-[15px] font-semibold text-muted">Nom</span>
          <input
            type="text"
            required
            maxLength={30}
            placeholder="Vacances"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-13 rounded-lg border border-line bg-background px-4 text-base"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[15px] font-semibold text-muted">Budget par période</span>
          <span className="flex h-13 items-center gap-2 rounded-lg border border-line bg-background px-4">
            <input
              type="text"
              inputMode="decimal"
              placeholder="Pas de budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-base"
            />
            <span aria-hidden="true" className="font-title text-xl text-muted">
              €
            </span>
          </span>
          <span className="text-sm text-muted">
            Laisse vide pour une enveloppe sans budget.
          </span>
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

        <div className="flex flex-col gap-1.5">
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-13.5 rounded-lg bg-brand font-bold text-on-brand disabled:opacity-60"
          >
            {submitLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="h-11 font-semibold text-muted"
          >
            Annuler
          </button>
        </div>
      </div>
    </form>
  )
}

type EnvelopePreviewProps = {
  name: string
  budgetCents: number | null
  icon: string
  color: string
}

/** La carte telle qu'elle apparaîtra dans la grille, avec les choix en cours */
function EnvelopePreview({ name, budgetCents, icon, color }: EnvelopePreviewProps) {
  const colorClasses = getEnvelopeColorClasses(color)

  // Un budget mal tapé (0, texte) s'affiche comme « pas de budget » ;
  // le bouton reste désactivé tant qu'il n'est pas corrigé
  let amount = <span className="text-[13px] text-muted">Sans budget</span>
  if (budgetCents !== null && budgetCents > 0) {
    amount = (
      <>
        <span className="font-title text-xl">{formatEuros(budgetCents)}</span>
        <span className="text-[13px] text-muted">par période</span>
      </>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex w-37.5 shrink-0 flex-col gap-0.5 overflow-hidden rounded-lg border border-line bg-surface px-3 pt-3 pb-3.5"
    >
      {/* Le rabat et le rond, comme sur les cartes de la grille */}
      <div
        className={`absolute inset-x-0 top-0 h-10 [clip-path:polygon(0_0,100%_0,50%_100%)] ${colorClasses}`}
      />
      <span
        className={`relative mt-3 mb-2 self-center rounded-full p-0.5 ${colorClasses}`}
      >
        <span className="flex size-8.5 items-center justify-center rounded-full bg-surface">
          <EnvelopeIconDrawing icon={icon} size={19} />
        </span>
      </span>

      {name.trim() !== '' ? (
        <span className="truncate font-semibold">{name.trim()}</span>
      ) : (
        <span className="font-semibold text-muted">Sans nom</span>
      )}
      {amount}
    </div>
  )
}
