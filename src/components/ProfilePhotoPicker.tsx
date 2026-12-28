import { useRef, useState, type ChangeEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { loadImage } from '../lib/photo'
import { PhotoCropDialog } from './PhotoCropDialog'

type ProfilePhotoPickerProps = {
  userId: string
  hasPhoto: boolean
}

/** Les boutons pour ajouter, changer ou retirer sa photo de profil */
export function ProfilePhotoPicker({ userId, hasPhoto }: ProfilePhotoPickerProps) {
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  // L'image choisie, tant qu'on est en train de la cadrer
  const [imageToCrop, setImageToCrop] = useState<HTMLImageElement | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return

    setLoading(true)
    setError('')
    try {
      setImageToCrop(await loadImage(file))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'La photo a un problème.')
    }
    setLoading(false)
    // On vide le champ : choisir deux fois la même image doit marcher
    input.value = ''
  }

  async function handleCropConfirm(photo: string) {
    setImageToCrop(null)
    await savePhoto(photo)
  }

  /** Enregistre la photo, ou la retire avec null */
  async function savePhoto(photo: string | null) {
    setLoading(true)
    setError('')
    // .select('id') : si la RLS refuse, la ligne n'est pas modifiée et la liste est vide
    const { data, error } = await supabase
      .from('profiles')
      .update({ photo })
      .eq('id', userId)
      .select('id')

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    if (data.length === 0) {
      setError("Ta photo n'a pas pu être enregistrée.")
      return
    }
    // La photo s'affiche aussi dans l'en-tête et la liste des membres : on recharge tout
    await queryClient.invalidateQueries()
  }

  let chooseLabel = 'Ajouter une photo'
  if (loading) {
    chooseLabel = 'Patiente…'
  } else if (hasPhoto) {
    chooseLabel = 'Changer la photo'
  }

  return (
    <div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        aria-label="Photo de profil"
        onChange={handleFileChange}
        className="hidden"
      />
      <div className="flex gap-4">
        <button
          type="button"
          disabled={loading}
          onClick={() => fileInput.current?.click()}
          className="py-2 text-sm font-semibold text-brand disabled:opacity-60"
        >
          {chooseLabel}
        </button>
        {hasPhoto && (
          <button
            type="button"
            disabled={loading}
            onClick={() => savePhoto(null)}
            className="py-2 text-sm font-semibold text-danger disabled:opacity-60"
          >
            Retirer
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {imageToCrop && (
        <PhotoCropDialog
          image={imageToCrop}
          onConfirm={handleCropConfirm}
          onCancel={() => setImageToCrop(null)}
        />
      )}
    </div>
  )
}
