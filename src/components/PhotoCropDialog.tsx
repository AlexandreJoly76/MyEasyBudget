import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import {
  clamp,
  drawPhoto,
  exportPhoto,
  getCropSquare,
  getImageMove,
  getTwoFingers,
  normalizeAngle,
  PHOTO_SIZE,
  type Point,
} from '../lib/photo'

const MAX_ZOOM = 4

type PhotoCropDialogProps = {
  image: HTMLImageElement
  onConfirm: (photo: string) => void
  onCancel: () => void
}

/** Fenêtre pour cadrer sa photo : un doigt la déplace, deux doigts la tournent et la zooment */
export function PhotoCropDialog({ image, onConfirm, onCancel }: PhotoCropDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const titleId = useId()

  const width = image.naturalWidth
  const height = image.naturalHeight

  // Le point de l'image placé au milieu du rond
  const [center, setCenter] = useState({ x: width / 2, y: height / 2 })
  const [zoom, setZoom] = useState(1)
  // En degrés, entre -180 et 180
  const [rotation, setRotation] = useState(0)
  // La dernière position de chaque doigt posé, retrouvée par son numéro (pointerId)
  const fingers = useRef(new Map<number, Point>())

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

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Deux doigts suffisent pour tous les gestes : on ignore les suivants
    if (fingers.current.size === 2) return
    // Le geste continue même si le doigt sort de la zone
    event.currentTarget.setPointerCapture(event.pointerId)
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.has(event.pointerId)) return

    const [oldFirst, oldSecond] = [...fingers.current.values()]
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const [first, second] = [...fingers.current.values()]

    // Un seul doigt : on déplace la photo
    if (!second) {
      movePhoto(oldFirst, first)
      return
    }

    // Deux doigts : leur milieu déplace la photo, leur écart la zoome, leur angle la tourne
    const before = getTwoFingers(oldFirst, oldSecond)
    const after = getTwoFingers(first, second)
    movePhoto(before.middle, after.middle)
    setZoom((currentZoom) =>
      clamp((currentZoom * after.distance) / before.distance, 1, MAX_ZOOM),
    )
    setRotation((currentRotation) =>
      normalizeAngle(currentRotation + after.angle - before.angle),
    )
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    fingers.current.delete(event.pointerId)
  }

  /** Déplace la photo comme le doigt, d'un point de l'écran à un autre */
  function movePhoto(from: Point, to: Point) {
    if (!canvasRef.current) return

    const displayedSize = canvasRef.current.clientWidth
    const move = getImageMove({ x: to.x - from.x, y: to.y - from.y }, rotation)

    setCenter((currentCenter) => {
      const square = getCropSquare(width, height, currentCenter, zoom)
      // Un pixel de l'écran vaut plusieurs pixels d'une grande image
      const scale = square.size / displayedSize
      // Tirer la photo vers la droite montre ce qui est à gauche : on soustrait
      return {
        x: square.x + square.size / 2 - move.x * scale,
        y: square.y + square.size / 2 - move.y * scale,
      }
    })
  }

  function handleQuarterTurn() {
    setRotation(normalizeAngle(rotation + 90))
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
          Un doigt pour la déplacer, deux doigts pour la tourner et zoomer.
        </p>

        {/* Toute la largeur réagit aux doigts : à deux, ils débordent facilement du rond.
            touch-none : ils bougent la photo au lieu de faire défiler ou zoomer la page */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="mt-3 cursor-grab touch-none py-2 active:cursor-grabbing"
        >
          <canvas
            ref={canvasRef}
            width={PHOTO_SIZE}
            height={PHOTO_SIZE}
            className="mx-auto size-64 rounded-full"
          />
        </div>

        <label className="mt-3 flex items-center gap-3">
          <span className="w-12 text-[15px] font-semibold text-muted">Zoom</span>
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

        {/* Sur ordinateur, il n'y a pas deux doigts : cette barre règle aussi l'angle */}
        <div className="flex items-center gap-3">
          <label className="flex min-w-0 flex-1 items-center gap-3">
            <span className="w-12 text-[15px] font-semibold text-muted">Angle</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="h-11 min-w-0 flex-1 accent-brand"
            />
          </label>
          <button
            type="button"
            aria-label="Tourner d'un quart de tour"
            onClick={handleQuarterTurn}
            className="flex size-11 items-center justify-center rounded-lg border border-line bg-background"
          >
            <ArrowClockwiseIcon size={20} />
          </button>
        </div>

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
