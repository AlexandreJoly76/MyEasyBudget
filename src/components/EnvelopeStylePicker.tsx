import { ENVELOPE_COLORS, ENVELOPE_ICONS } from '../lib/envelopeStyle'
import { EnvelopeIcon } from './EnvelopeIcon'

type EnvelopeStylePickerProps = {
  icon: string
  color: string
  onIconChange: (icon: string) => void
  onColorChange: (color: string) => void
}

/** Choisir l'icône et la couleur d'une enveloppe (formulaires du gestionnaire) */
export function EnvelopeStylePicker({
  icon,
  color,
  onIconChange,
  onColorChange,
}: EnvelopeStylePickerProps) {
  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-semibold">Icône</legend>
        <div className="grid grid-cols-5 gap-2">
          {ENVELOPE_ICONS.map((choice) => {
            const isSelected = choice.key === icon
            return (
              <button
                key={choice.key}
                type="button"
                aria-label={choice.label}
                aria-pressed={isSelected}
                onClick={() => onIconChange(choice.key)}
                className={`flex h-13 items-center justify-center rounded-2xl border-2 ${
                  isSelected ? 'border-brand' : 'border-transparent'
                }`}
              >
                <EnvelopeIcon icon={choice.key} color={color} />
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-semibold">Couleur</legend>
        <div className="flex flex-wrap gap-2">
          {ENVELOPE_COLORS.map((choice) => {
            const isSelected = choice.key === color
            return (
              <button
                key={choice.key}
                type="button"
                aria-label={choice.label}
                aria-pressed={isSelected}
                onClick={() => onColorChange(choice.key)}
                className={`size-11 rounded-full border-2 p-1 ${
                  isSelected ? 'border-brand' : 'border-transparent'
                }`}
              >
                {/* Fond pastel avec, au centre, la couleur de l'icône (bg-current) */}
                <span
                  className={`flex size-full items-center justify-center rounded-full ${choice.classes}`}
                >
                  <span className="size-4 rounded-full bg-current" />
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>
    </>
  )
}
