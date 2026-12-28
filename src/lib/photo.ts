/** Côté de la photo enregistrée, en pixels : net même en grand sur le profil */
const PHOTO_SIZE = 256
const JPEG_QUALITY = 0.8

/** Le plus grand carré possible au centre d'une image */
export function getCenterSquare(width: number, height: number) {
  const size = Math.min(width, height)
  return {
    x: (width - size) / 2,
    y: (height - size) / 2,
    size,
  }
}

/**
 * Transforme l'image choisie en petite photo carrée, prête à enregistrer.
 * Redessiner l'image retire aussi ses informations cachées, comme le lieu de prise de vue.
 */
export async function createProfilePhoto(file: File): Promise<string> {
  const image = await loadImage(file)
  const square = getCenterSquare(image.naturalWidth, image.naturalHeight)

  const canvas = document.createElement('canvas')
  canvas.width = PHOTO_SIZE
  canvas.height = PHOTO_SIZE
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Ton navigateur ne peut pas préparer la photo.')
  }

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
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY)
}

async function loadImage(file: File): Promise<HTMLImageElement> {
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
