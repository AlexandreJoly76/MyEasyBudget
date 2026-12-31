/** Côté de la photo enregistrée, en pixels : net même en grand sur le profil */
export const PHOTO_SIZE = 256
const JPEG_QUALITY = 0.8

export type Point = { x: number; y: number }

/**
 * La partie carrée de l'image à garder, autour du point choisi.
 * Zoom 1 : le plus grand carré possible ; zoom 2 : un carré deux fois plus petit.
 * Le carré ne sort jamais de l'image : près d'un bord, il s'arrête contre lui.
 * Le rond affiché tient dans ce carré : il reste donc rempli, quel que soit l'angle de la photo.
 */
export function getCropSquare(
  width: number,
  height: number,
  center: Point,
  zoom: number,
) {
  const size = Math.min(width, height) / zoom
  return {
    x: clamp(center.x - size / 2, 0, width - size),
    y: clamp(center.y - size / 2, 0, height - size),
    size,
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Le déplacement du doigt sur l'écran, traduit dans le sens de l'image d'origine.
 * Exemple : photo tournée de 90°, glisser vers le bas suit la largeur de l'image.
 */
export function getImageMove(move: Point, rotation: number): Point {
  // L'image a tourné dans un sens : on tourne le déplacement dans l'autre sens
  const angle = toRadians(-rotation)
  return {
    x: move.x * Math.cos(angle) - move.y * Math.sin(angle),
    y: move.x * Math.sin(angle) + move.y * Math.cos(angle),
  }
}

/** Ce que forment deux doigts posés : leur milieu, leur écart et l'angle de la ligne qui les relie */
export function getTwoFingers(first: Point, second: Point) {
  const gapX = second.x - first.x
  const gapY = second.y - first.y
  return {
    middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(gapX, gapY),
    angle: (Math.atan2(gapY, gapX) * 180) / Math.PI,
  }
}

/** Ramène un angle entre -180 et 180 degrés : 190° et -170° sont la même position */
export function normalizeAngle(angle: number): number {
  if (angle > 180) {
    return angle - 360
  }
  if (angle < -180) {
    return angle + 360
  }
  return angle
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/** Ouvre l'image choisie, ou explique pourquoi c'est impossible */
export async function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
  } catch {
    throw new Error('Cette image ne peut pas être lue. Essaie avec une autre photo.')
  } finally {
    URL.revokeObjectURL(url)
  }
  return image
}

/** Dessine dans le canvas la partie choisie de l'image, tournée de l'angle choisi (en degrés) */
export function drawPhoto(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  square: { x: number; y: number; size: number },
  rotation: number,
) {
  const context = canvas.getContext('2d')
  if (!context) return

  // Le JPEG ne gère pas la transparence : sans fond blanc, elle deviendrait noire
  context.fillStyle = 'white'
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE)

  // Le canvas tourne autour de son coin : on place d'abord ce point au milieu du dessin
  context.save()
  context.translate(PHOTO_SIZE / 2, PHOTO_SIZE / 2)
  context.rotate(toRadians(rotation))
  context.scale(PHOTO_SIZE / square.size, PHOTO_SIZE / square.size)
  // Le centre du carré choisi tombe au milieu du dessin
  context.drawImage(image, -square.x - square.size / 2, -square.y - square.size / 2)
  // Sans ce retour à zéro, le prochain dessin tournerait en plus de celui-ci
  context.restore()
}

/**
 * Transforme le dessin en petite photo, prête à enregistrer.
 * Elle ne contient plus les informations cachées de l'originale, comme le lieu de prise de vue.
 */
export function exportPhoto(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
}
