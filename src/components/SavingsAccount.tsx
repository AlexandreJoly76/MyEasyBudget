import { useState, type SubmitEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  CoinsIcon,
} from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { eurosToCents, formatEuros } from '../lib/money'
import { sumCents } from '../lib/savings'
import { formatShortDay } from '../lib/day'
import { ConfirmDialog } from './ConfirmDialog'
import {
  buildSavingsHistory,
  type ClosureSaving,
  type Deposit,
  type SavingsMovement,
  type Withdrawal,
} from '../lib/savingsAccount'

/** Ce que fait le formulaire : mettre de l'argent de côté, ou en reprendre */
type MovementKind = 'deposit' | 'withdrawal'

type SavingsAccountProps = {
  householdId: string
  isManager: boolean
}

/** L'épargne du foyer : le total, l'historique, et les versements et retraits du gestionnaire */
export function SavingsAccount({ householdId, isManager }: SavingsAccountProps) {
  const [kind, setKind] = useState<MovementKind>('deposit')
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // Le mouvement dont on demande la confirmation de suppression ; null si aucun
  const [movementToDelete, setMovementToDelete] = useState<SavingsMovement | null>(null)

  const savings = useQuery({
    queryKey: ['savings-account', householdId],
    queryFn: async () => {
      const [closures, deposits, withdrawals] = await Promise.all([
        supabase
          .from('period_closures')
          .select('period_start, saved_cents')
          .eq('household_id', householdId)
          .overrideTypes<ClosureSaving[], { merge: false }>(),
        supabase
          .from('savings_deposits')
          .select('id, label, amount_cents, deposited_on')
          .eq('household_id', householdId)
          .overrideTypes<Deposit[], { merge: false }>(),
        supabase
          .from('savings_withdrawals')
          .select('id, label, amount_cents, withdrawn_on')
          .eq('household_id', householdId)
          .overrideTypes<Withdrawal[], { merge: false }>(),
      ])
      if (closures.error) throw closures.error
      if (deposits.error) throw deposits.error
      if (withdrawals.error) throw withdrawals.error

      return buildSavingsHistory(closures.data, deposits.data, withdrawals.data)
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    // Un versement et un retrait ont les mêmes colonnes, dans deux tables différentes
    let table = 'savings_deposits'
    if (kind === 'withdrawal') {
      table = 'savings_withdrawals'
    }
    const { error } = await supabase.from(table).insert({
      household_id: householdId,
      label: label.trim(),
      amount_cents: eurosToCents(amount),
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setLabel('')
    setAmount('')
    await savings.refetch()
  }

  async function deleteMovement(movement: SavingsMovement) {
    setMovementToDelete(null)
    setError('')

    // Comme pour l'ajout : on choisit la table selon le genre de mouvement
    let table = ''
    let id = ''
    if (movement.deposit) {
      table = 'savings_deposits'
      id = movement.deposit.id
    } else if (movement.withdrawal) {
      table = 'savings_withdrawals'
      id = movement.withdrawal.id
    } else {
      // Une clôture se corrige depuis l'écran des clôtures, pas ici
      return
    }
    const { error } = await supabase.from(table).delete().eq('id', id)

    if (error) {
      setError(error.message)
      return
    }
    await savings.refetch()
  }

  if (savings.isPending) return null

  if (savings.isError) {
    return (
      <p role="alert" className="mt-4 text-sm font-medium text-danger">
        Impossible de charger l'épargne : {savings.error.message}
      </p>
    )
  }

  const history = savings.data
  const balanceCents = sumCents(history.map((movement) => movement.amountCents))

  const amountCents = eurosToCents(amount)
  // Seul un retrait est limité par le solde
  const isOverBalance = kind === 'withdrawal' && amountCents > balanceCents
  const canSubmit = label.trim() !== '' && amountCents > 0 && !isOverBalance && !loading

  let submitLabel = "Verser à l'épargne"
  let labelPlaceholder = 'Prime, cadeau…'
  if (kind === 'withdrawal') {
    submitLabel = "Retirer de l'épargne"
    labelPlaceholder = 'Vacances, réparation…'
  }
  if (loading) {
    submitLabel = 'Patiente…'
  }

  return (
    <>
      {/* Le solde dans une enveloppe scellée : rabat fermé et cachet jaune */}
      <section className="relative mt-4 overflow-hidden rounded-lg bg-hero px-6 pt-30 pb-5 text-center text-on-hero">
        <svg
          viewBox="0 0 100 24"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-21 w-full"
        >
          <path d="M0 0h100L50 23.5z" fill="currentColor" fillOpacity="0.08" />
          <path
            d="M0 0 50 23.5 100 0"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          aria-hidden="true"
          className="absolute top-15.5 left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-full bg-stamp text-on-stamp"
        >
          <CoinsIcon size={20} weight="bold" />
        </span>

        <p className="relative text-[15px] font-semibold text-hero-muted">
          Solde de l'épargne
        </p>
        <p className="relative mt-1.5 font-title text-[54px] leading-none tracking-tight">
          {formatEuros(balanceCents)}
        </p>
      </section>

      <Link
        to="/cloture"
        className="mt-4 flex min-h-15 items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3"
      >
        <CalendarBlankIcon size={22} aria-hidden="true" className="shrink-0 text-brand" />
        <span className="flex flex-1 flex-col">
          <span className="font-semibold">Clôturer ou modifier une période</span>
          <span className="text-sm text-muted">
            Change les chiffres ou le montant épargné
          </span>
        </span>
        <CaretRightIcon size={18} aria-hidden="true" className="shrink-0 text-muted" />
      </Link>

      <h2 className="mt-6 mb-1.5 font-title text-[22px]">Mouvements</h2>

      {history.length === 0 && (
        <p className="text-sm text-muted">
          Rien pour l'instant : l'épargne se remplit à chaque clôture de période, ou avec
          un versement.
        </p>
      )}

      {history.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface px-4">
          {history.map((movement) => (
            <SavingsMovementRow
              key={movement.key}
              movement={movement}
              canDelete={isManager}
              onDelete={setMovementToDelete}
            />
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {isManager && (
        <>
          <h2 className="mt-6 mb-1.5 font-title text-[22px]">Verser ou retirer</h2>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
          >
            <div className="flex gap-1 rounded-lg bg-line p-1">
              <KindButton
                label="Verser"
                isSelected={kind === 'deposit'}
                onClick={() => setKind('deposit')}
              />
              <KindButton
                label="Retirer"
                isSelected={kind === 'withdrawal'}
                onClick={() => setKind('withdrawal')}
              />
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold text-muted">Pour quoi ?</span>
              <input
                type="text"
                required
                maxLength={40}
                placeholder={labelPlaceholder}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-13 rounded-lg border border-line bg-background px-4 text-base"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-semibold text-muted">Montant</span>
              <input
                type="text"
                inputMode="decimal"
                required
                placeholder="0,00 €"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-13 rounded-lg border border-line bg-background px-4 text-base"
              />
            </label>

            {kind === 'withdrawal' && isOverBalance && (
              <p className="text-sm text-danger">
                C'est plus que l'épargne du foyer ({formatEuros(balanceCents)}).
              </p>
            )}
            {kind === 'withdrawal' && !isOverBalance && (
              <p className="text-sm text-muted">
                Jusqu'à {formatEuros(balanceCents)}, le solde actuel.
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              className="h-13 rounded-lg border-[1.5px] border-brand font-bold text-brand disabled:opacity-60"
            >
              {submitLabel}
            </button>
          </form>
        </>
      )}

      {movementToDelete && (
        <DeleteMovementDialog
          movement={movementToDelete}
          onConfirm={() => deleteMovement(movementToDelete)}
          onCancel={() => setMovementToDelete(null)}
        />
      )}
    </>
  )
}

type SavingsMovementRowProps = {
  movement: SavingsMovement
  /** Vrai pour le gestionnaire : lui seul peut supprimer un versement ou un retrait */
  canDelete: boolean
  onDelete: (movement: SavingsMovement) => void
}

/** Un mouvement de l'épargne : une mise de côté (+, en vert) ou un retrait (−, en rouge) */
function SavingsMovementRow({ movement, canDelete, onDelete }: SavingsMovementRowProps) {
  const deposit = movement.deposit
  const withdrawal = movement.withdrawal

  let title = `Clôture du ${formatShortDay(movement.day)}`
  let detail = 'Mise de côté'
  let colorClass = 'text-brand'
  let amountText = `+${formatEuros(movement.amountCents)}`
  let Icon = ArrowDownIcon
  if (deposit) {
    title = deposit.label
    detail = `Versement du ${formatShortDay(movement.day)}`
  }
  if (withdrawal) {
    title = withdrawal.label
    detail = `Retrait du ${formatShortDay(movement.day)}`
    colorClass = 'text-danger'
    amountText = `−${formatEuros(-movement.amountCents)}`
    Icon = ArrowUpIcon
  }

  return (
    <li className="flex items-center gap-3 py-3">
      {/* Le rond prend la couleur du mouvement grâce à border-current */}
      <span
        aria-hidden="true"
        className={`flex size-9.5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current ${colorClass}`}
      >
        <Icon size={18} weight="bold" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{title}</span>
        <span className="text-sm text-muted">{detail}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span className={`font-title text-lg ${colorClass}`}>{amountText}</span>
        {/* Une clôture se corrige depuis l'écran des clôtures, pas ici */}
        {canDelete && (deposit || withdrawal) && (
          <button
            type="button"
            onClick={() => onDelete(movement)}
            className="py-1 text-sm font-semibold text-danger"
          >
            Supprimer
          </button>
        )}
      </span>
    </li>
  )
}

type KindButtonProps = {
  label: string
  isSelected: boolean
  onClick: () => void
}

/** Un des deux onglets « Verser » / « Retirer » */
function KindButton({ label, isSelected, onClick }: KindButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={`h-10 flex-1 rounded-md text-[15px] font-semibold ${
        isSelected ? 'bg-surface text-ink shadow-sm' : 'text-muted'
      }`}
    >
      {label}
    </button>
  )
}

type DeleteMovementDialogProps = {
  movement: SavingsMovement
  onConfirm: () => void
  onCancel: () => void
}

/** La confirmation avant de supprimer un versement libre ou un retrait */
function DeleteMovementDialog({
  movement,
  onConfirm,
  onCancel,
}: DeleteMovementDialogProps) {
  let title = 'Supprimer ce versement ?'
  let consequence = "Le montant sortira de l'épargne."
  let label = movement.deposit?.label ?? ''
  if (movement.withdrawal) {
    title = 'Supprimer ce retrait ?'
    consequence = "Le montant reviendra dans l'épargne."
    label = movement.withdrawal.label
  }
  const amountText = formatEuros(Math.abs(movement.amountCents))

  return (
    <ConfirmDialog
      title={title}
      message={`${label} · ${amountText}. ${consequence}`}
      confirmLabel="Supprimer"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}
