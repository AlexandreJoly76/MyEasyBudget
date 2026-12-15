import { useEffect, useId, useRef, type MouseEvent } from 'react'

type ConfirmDialogProps = {
  title: string
  /** Précise ce qui va se passer, par exemple le montant de la dépense */
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Fenêtre de confirmation, à la place de window.confirm.
 * Elle s'ouvre dès qu'elle est affichée : le parent l'affiche seulement quand il faut confirmer.
 * Elle utilise <dialog>, qui gère déjà la touche Échap, le focus et le fond grisé.
 */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Identifiant unique qui relie la fenêtre à son titre, pour les lecteurs d'écran
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    // En développement, React lance cet effet deux fois : on n'ouvre pas une fenêtre déjà ouverte
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  // Un clic sur le fond grisé, autour de la fenêtre, annule
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={onCancel}
      onClick={handleClick}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-3xl bg-surface p-0 text-ink backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-title text-xl font-bold">
          {title}
        </h2>
        <p className="mt-2 text-muted">{message}</p>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl border border-line bg-background font-semibold"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 rounded-2xl bg-danger font-bold text-on-brand"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
