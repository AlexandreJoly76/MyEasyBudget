import { useState, type SubmitEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { formatSpentOnLabel, toLocalIsoDay } from '../lib/day'
import { getRemainingAfterExpense } from '../lib/envelope'
import { getEnvelopeColorClasses } from '../lib/envelopeStyle'
import { findBrand } from '../lib/brands'
import { BrandLogo } from './BrandLogo'
import { EnvelopeIconDrawing } from './EnvelopeIcon'

// Les enveloppes proposées au gestionnaire, avec leur icône et leur couleur
const DEFAULT_CATEGORIES = [
  { name: 'Courses', icon: 'shopping-cart', color: 'amber' },
  { name: 'Transport', icon: 'car', color: 'blue' },
  { name: 'Santé', icon: 'heartbeat', color: 'pink' },
  { name: 'Loisirs', icon: 'popcorn', color: 'violet' },
  { name: 'Maison', icon: 'house', color: 'green' },
  { name: 'Divers', icon: 'package', color: 'gray' },
]

type Category = {
  id: string
  name: string
  budget_cents: number | null
  icon: string
  color: string
}

type ExpenseFormProps = {
  householdId: string
  isManager: boolean
  /** La période en cours : pour dire ce qu'il restera dans l'enveloppe choisie */
  periodStart: string
  periodEnd: string
}

export function ExpenseForm({
  householdId,
  isManager,
  periodStart,
  periodEnd,
}: ExpenseFormProps) {
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [note, setNote] = useState('')
  const [today] = useState(() => toLocalIsoDay(new Date()))
  const [spentOn, setSpentOn] = useState(today)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isAddingDefaults, setIsAddingDefaults] = useState(false)

  const categories = useQuery({
    // 'icons' à la fin : d'autres écrans lisent ['categories', householdId]
    // sans les colonnes icon et color, il ne faut pas mélanger les deux
    queryKey: ['categories', householdId, 'icons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, budget_cents, icon, color')
        .eq('household_id', householdId)
        .order('name')
        .overrideTypes<Category[], { merge: false }>()
      if (error) throw error
      return data
    },
  })

  // Ce qui a déjà été dépensé dans l'enveloppe choisie, sur la période en cours.
  // La clé commence par 'expenses' : elle est rechargée après chaque nouvelle dépense.
  const spentInCategory = useQuery({
    queryKey: ['expenses', householdId, 'category-total', categoryId, periodStart],
    // Rien à lire tant qu'aucune enveloppe n'est choisie
    enabled: categoryId !== '',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select('amount_cents')
        .eq('category_id', categoryId)
        .gte('spent_on', periodStart)
        .lte('spent_on', periodEnd)
      if (error) throw error

      let totalCents = 0
      for (const expense of data) {
        totalCents += expense.amount_cents
      }
      return totalCents
    },
  })

  const amountCents = eurosToCents(amount)
  // L'enseigne reconnue pendant la frappe : son logo s'affichera dans l'historique
  const brand = findBrand(note)
  // Pas besoin d'enveloppe : sans choix, la dépense ira dans « Divers »
  const canSubmit = amountCents > 0 && spentOn !== '' && !loading

  async function addDefaultCategories() {
    setIsAddingDefaults(true)
    setError('')

    // upsert + ignoreDuplicates : si les enveloppes existent déjà (deux onglets,
    // deux gestionnaires en même temps), la base ignore les doublons au lieu de
    // renvoyer une erreur
    const { error } = await supabase.from('categories').upsert(
      DEFAULT_CATEGORIES.map((category) => ({
        ...category,
        household_id: householdId,
      })),
      { onConflict: 'household_id,name', ignoreDuplicates: true },
    )

    setIsAddingDefaults(false)

    if (error) {
      setError(error.message)
      return
    }
    await categories.refetch()
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    let envelopeId = categoryId
    let envelopeName = ''
    if (envelopeId === '') {
      // Retrouve « Divers », ou la crée (budget de 100 €) si le foyer n'en a pas
      const fallback = await supabase.rpc('get_or_create_fallback_envelope')
      if (fallback.error) {
        setLoading(false)
        setError(fallback.error.message)
        return
      }
      envelopeId = fallback.data
      envelopeName = 'Divers'
    }

    const { error } = await supabase.from('expenses').insert({
      household_id: householdId,
      category_id: envelopeId,
      amount_cents: amountCents,
      note: note.trim() || null,
      spent_on: spentOn,
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    if (envelopeName) {
      setSuccess(`Dépense de ${formatEuros(amountCents)} ajoutée dans ${envelopeName}.`)
    } else {
      setSuccess(`Dépense de ${formatEuros(amountCents)} ajoutée.`)
    }
    setAmount('')
    setNote('')
    await queryClient.invalidateQueries({ queryKey: ['expenses'] })
    await queryClient.invalidateQueries({ queryKey: ['savings'] })
    await queryClient.invalidateQueries({ queryKey: ['envelopes'] })
    // « Divers » vient peut-être d'être créée : elle doit apparaître dans la grille
    await queryClient.invalidateQueries({ queryKey: ['categories'] })
  }

  if (categories.isPending) return null

  // Pour la phrase « Il restera … dans Courses », quand on connaît tout ce qu'il faut
  const selectedCategory = categories.data?.find((category) => category.id === categoryId)
  let remaining = null
  if (selectedCategory && spentInCategory.data !== undefined) {
    remaining = getRemainingAfterExpense(
      selectedCategory.budget_cents,
      spentInCategory.data,
      amountCents,
    )
  }

  let submitLabel = 'Ajouter la dépense'
  if (loading) {
    submitLabel = 'Patiente…'
  } else if (amountCents > 0) {
    submitLabel = `Ajouter ${formatEuros(amountCents)}`
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
      {/* Le montant, écrit en très grand, comme sur un ticket de caisse */}
      <label className="flex flex-col gap-1 border-b border-line pb-3">
        <span className="text-sm font-semibold text-muted">Montant</span>
        <span className="flex items-baseline gap-2">
          <input
            type="text"
            inputMode="decimal"
            required
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-w-0 bg-transparent font-title text-6xl placeholder:text-line"
          />
          <span aria-hidden="true" className="font-title text-4xl text-muted">
            €
          </span>
        </span>
      </label>

      {remaining && (
        <p
          role="status"
          className={`-mt-2 text-[15px] ${remaining.isOver ? 'text-danger' : 'text-muted'}`}
        >
          <RemainingSentence
            envelopeName={selectedCategory?.name ?? ''}
            amountCents={remaining.amountCents}
            isOver={remaining.isOver}
          />
        </p>
      )}

      <p id="envelope-label" className="-mb-2 text-sm font-semibold text-muted">
        Enveloppe
      </p>

      {categories.data?.length === 0 && !isManager && (
        <p className="text-sm text-muted">
          Le gestionnaire n'a pas encore créé les enveloppes du foyer.
        </p>
      )}

      {categories.data?.length === 0 && isManager && (
        <button
          type="button"
          onClick={addDefaultCategories}
          // Grisé pendant l'envoi : un double-clic n'envoie qu'une seule demande
          disabled={isAddingDefaults}
          className="h-13 rounded-lg border-2 border-brand font-bold text-brand disabled:opacity-60"
        >
          {isAddingDefaults ? 'Patiente…' : 'Ajouter les enveloppes proposées'}
        </button>
      )}

      <div
        role="group"
        aria-labelledby="envelope-label"
        className="grid grid-cols-3 gap-2"
      >
        {categories.data?.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={category.id === categoryId}
            onClick={() => setCategoryId(category.id)}
            // Chaque pastille prend la couleur de son enveloppe ; la choisie est entourée
            className={`flex min-h-19.5 flex-col items-center justify-center gap-1.5 rounded-lg px-1.5 py-3 text-sm font-semibold ${getEnvelopeColorClasses(category.color)} ${
              category.id === categoryId ? 'ring-2 ring-current ring-inset' : ''
            }`}
          >
            <EnvelopeIconDrawing icon={category.icon} size={22} />
            <span className="max-w-full truncate">{category.name}</span>
          </button>
        ))}
      </div>

      {categoryId === '' && (
        <p className="-mt-2 text-sm text-muted">
          Sans enveloppe choisie, la dépense ira dans Divers.
        </p>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-muted">Note</span>
        <span className="flex items-center gap-2">
          <input
            type="text"
            maxLength={100}
            placeholder="Facultatif, par exemple Lidl"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="h-13 min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 text-base"
          />
          {brand && <BrandLogo brand={brand} />}
        </span>
      </label>

      {/* La date s'affiche en toutes lettres. Le vrai champ date est posé dessus,
          transparent : le toucher ouvre le calendrier du téléphone. */}
      <label className="relative flex min-h-11 items-center gap-2.5 text-[15px] text-muted">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="5" width="17" height="15" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
        <span className="flex-1">{formatSpentOnLabel(spentOn, today)}</span>
        <span className="text-sm font-semibold text-brand">Changer</span>
        <input
          type="date"
          aria-label="Date de la dépense"
          required
          max={today}
          value={spentOn}
          onChange={(e) => setSpentOn(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker()}
          className="absolute inset-0 opacity-0"
        />
      </label>

      {spentInCategory.isError && (
        <p role="alert" className="text-sm font-medium text-danger">
          Impossible de calculer ce qui reste dans l'enveloppe :{' '}
          {spentInCategory.error.message}
        </p>
      )}
      {categories.isError && (
        <p role="alert" className="text-sm font-medium text-danger">
          Impossible de charger les enveloppes : {categories.error.message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm font-medium text-brand">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="h-15 rounded-lg bg-brand text-lg font-bold text-on-brand disabled:opacity-60"
      >
        {submitLabel}
      </button>
    </form>
  )
}

type RemainingSentenceProps = {
  envelopeName: string
  amountCents: number
  isOver: boolean
}

/** « Il restera 263,10 € dans Courses. » ou « Santé dépassera son budget de 39 €. » */
function RemainingSentence({
  envelopeName,
  amountCents,
  isOver,
}: RemainingSentenceProps) {
  if (isOver) {
    return (
      <>
        {envelopeName} dépassera son budget de{' '}
        <strong className="font-bold">{formatEuros(amountCents)}</strong>.
      </>
    )
  }
  return (
    <>
      Il restera{' '}
      <strong className="font-bold text-ink">{formatEuros(amountCents)}</strong> dans{' '}
      {envelopeName}.
    </>
  )
}
