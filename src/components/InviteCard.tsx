import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function InviteCard() {
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function handleCreate() {
    setError('')
    setCopied(false)

    const { data, error } = await supabase.rpc('create_invitation')

    if (error) {
      setError(error.message)
      return
    }
    setCode(data)
  }

  async function handleCopy() {
    setError('')
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setError('Impossible de copier : recopie le code à la main.')
    }
  }

  return (
    <section className="mt-6 flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5">
      <h2 className="font-semibold">Inviter quelqu'un</h2>

      {code && (
        <>
          <p className="text-center font-title text-3xl font-bold tracking-widest">
            {code}
          </p>
          <p className="text-center text-[13px] text-muted">
            Valable 7 jours, pour une seule personne
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="h-13 rounded-2xl bg-brand font-bold text-on-brand"
          >
            {copied ? 'Copié !' : 'Copier le code'}
          </button>
        </>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleCreate}
        className="h-13 rounded-2xl border-2 border-brand font-bold text-brand"
      >
        {code ? 'Générer un autre code' : "Créer un code d'invitation"}
      </button>
    </section>
  )
}
