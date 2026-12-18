import { useState } from 'react'
import { CopyIcon } from '@phosphor-icons/react'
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
    <section className="mt-6 rounded-lg border border-line bg-surface p-4">
      <h2 className="font-semibold">Inviter quelqu'un</h2>
      <p className="text-sm text-muted">
        Donne ce code à la personne. Il ne sert qu'une fois et reste valable 7 jours.
      </p>

      {code && (
        <div className="mt-3 flex items-center gap-2.5 rounded-lg border-[1.5px] border-dashed border-line bg-background px-3.5 py-3">
          <p className="flex-1 font-title text-[26px] tracking-[.14em]">{code}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-10 items-center gap-1.5 rounded-lg bg-brand-soft px-3 text-sm font-bold text-brand"
          >
            <CopyIcon size={16} weight="bold" />
            {copied ? 'Copié !' : 'Copier'}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      {code ? (
        <button
          type="button"
          onClick={handleCreate}
          className="mt-2 py-2 text-sm font-semibold text-brand"
        >
          Générer un autre code
        </button>
      ) : (
        <button
          type="button"
          onClick={handleCreate}
          className="mt-3 h-13 w-full rounded-lg border-[1.5px] border-brand font-bold text-brand"
        >
          Créer un code d'invitation
        </button>
      )}
    </section>
  )
}
