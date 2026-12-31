import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import {
  drawPhoto,
  exportPhoto,
  getCropSquare,
  getImageMove,
  PHOTO_SIZE,
} from '../lib/photo'

const MAX_ZOOM = 4

type PhotoCropDialogProps = {
  image: HTMLImageElement
  onConfirm: (photo: string) => void
  onCancel: () => void
}

/** Fenêtre pour cadrer sa photo : on la déplace avec le doigt, on la tourne et on règle le zoom */
export function PhotoCropDialog({ image, onConfirm, onCancel }: PhotoCropDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const titleId = useId()

  const width = image.naturalWidth
  const height = image.naturalHeight

  // Le point de l'image placé au milieu du rond
  const [center, setCenter] = useState({ x: width / 2, y: height / 2 })
  const [zoom, setZoom] = useState(1)
  // En degrés : 0, 90, 180 ou 270
  const [rotation, setRotation] = useState(0)
  // La dernière position du doigt pendant un déplacement, sinon null
  const lastPointer = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    // En développement, React lance cet effet deux fois : on n'ouvre pas une fenêtre déjà ouverte
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  // L'aperçu est le dessin qui sera enregistré : ce qu'on voit est ce qu'on obtient
  useEffect(() => {
    if (canvasRef.current) {
      const square = getCropSquare(width, height, center, zoom)
      drawPhoto(canvasRef.current, image, square, rotation)
    }
  }, [image, width, height, center, zoom, rotation])

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    // Un seul doigt déplace la photo : on ignore les suivants
    if (!event.isPrimary) return
    // Le déplacement continue même si le doigt sort du rond
    event.currentTarget.setPointerCapture(event.pointerId)
    lastPointer.current = { x: event.clientX, y: event.clientY }
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || !lastPointer.current) return

    const screenMove = {
      x: event.clientX - lastPointer.current.x,
      y: event.clientY - lastPointer.current.y,
    }
    const imageMove = getImageMove(screenMove, rotation)
    lastPointer.current = { x: event.clientX, y: event.clientY }
    const displayedSize = event.currentTarget.clientWidth

    setCenter((currentCenter) => {
      const square = getCropSquare(width, height, currentCenter, zoom)
      // Un pixel de l'écran vaut plusieurs pixels d'une grande image
      const scale = square.size / displayedSize
      // Tirer la photo vers la droite montre ce qui est à gauche : on soustrait
      return {
        x: square.x + square.size / 2 - imageMove.x * scale,
        y: square.y + square.size / 2 - imageMove.y * scale,
      }
    })
  }

  function handlePointerEnd() {
    lastPointer.current = null
  }

  function handleRotate() {
    // Après 270°, on revient à 0°
    setRotation((rotation + 90) % 360)
  }

  function handleConfirm() {
    if (canvasRef.current) {
      onConfirm(exportPhoto(canvasRef.current))
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={onCancel}
      className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-lg bg-surface p-0 text-ink backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-title text-xl">
          Cadre ta photo
        </h2>
        <p className="mt-2 text-muted">
          Déplace-la avec le doigt, tourne-la et règle le zoom.
        </p>

        {/* touch-none : le doigt déplace la photo au lieu de faire défiler la page */}
        <canvas
          ref={canvasRef}
          width={PHOTO_SIZE}
          height={PHOTO_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="mx-auto mt-5 size-64 cursor-grab touch-none rounded-full active:cursor-grabbing"
        />

        <button
          type="button"
          onClick={handleRotate}
          className="mx-auto mt-4 flex h-11 items-center gap-2 rounded-lg border border-line bg-background px-4 font-semibold"
        >
          <ArrowClockwiseIcon size={20} />
          Tourner
        </button>

        <label className="mt-3 flex items-center gap-3">
          <span className="text-[15px] font-semibold text-muted">Zoom</span>
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-11 min-w-0 flex-1 accent-brand"
          />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-lg border border-line bg-background font-semibold"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="h-12 rounded-lg bg-brand font-bold text-on-brand"
          >
            Utiliser
          </button>
        </div>
      </div>
    </dialog>
  )
}
