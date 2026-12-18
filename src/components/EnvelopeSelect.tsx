type EnvelopeSelectProps = {
  envelopes: { id: string; name: string }[]
  /** L'identifiant de l'enveloppe choisie ; '' pour « aucune » */
  value: string
  onChange: (envelopeId: string) => void
}

/** Liste déroulante pour rattacher une charge fixe à une enveloppe (facultatif) */
export function EnvelopeSelect({ envelopes, value, onChange }: EnvelopeSelectProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">Enveloppe</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-13 rounded-[14px] border border-line bg-background px-4 text-base"
      >
        <option value="">Aucune</option>
        {envelopes.map((envelope) => (
          <option key={envelope.id} value={envelope.id}>
            {envelope.name}
          </option>
        ))}
      </select>
    </label>
  )
}
