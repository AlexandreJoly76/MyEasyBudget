/** Côté de la photo enregistrée, en pixels : net même en grand sur le profil */
export const PHOTO_SIZE = 256
const JPEG_QUALITY = 0.8

type Point = { x: number; y: number }

/**
 * La partie carrée de l'image à garder, autour du point choisi.
 * Zoom 1 : le plus grand carré possible ; zoom 2 : un carré deux fois plus petit.
 * Le carré ne sort jamais de l'image : près d'un bord, il s'arrête contre lui.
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

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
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

/** Dessine dans le canvas la partie choisie de l'image */
export function drawPhoto(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  square: { x: number; y: number; size: number },
) {
  const context = canvas.getContext('2d')
  if (!context) return

  // Le JPEG ne gère pas la transparence : sans fond blanc, elle deviendrait noire
  context.fillStyle = 'white'
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE)
  context.drawImage(
    image,
    square.x,
    square.y,
    square.size,
    square.size,
    0,
    0,
    PHOTO_SIZE,
    PHOTO_SIZE,
  )
}

/**
 * Transforme le dessin en petite photo, prête à enregistrer.
 * Elle ne contient plus les informations cachées de l'originale, comme le lieu de prise de vue.
 */
export function exportPhoto(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
}
