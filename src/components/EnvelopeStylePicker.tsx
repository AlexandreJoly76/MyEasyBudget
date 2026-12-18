import {
  ENVELOPE_COLORS,
  ENVELOPE_ICONS,
  getEnvelopeColorClasses,
} from '../lib/envelopeStyle'
import { EnvelopeIconDrawing } from './EnvelopeIcon'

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
  const colorClasses = getEnvelopeColorClasses(color)

  return (
    <>
      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold text-muted">Icône</legend>
        {/* Les 21 icônes tiennent en 3 lignes de 7, dessinées dans la couleur choisie */}
        <div className="grid grid-cols-7 gap-1">
          {ENVELOPE_ICONS.map((choice) => {
            const isSelected = choice.key === icon
            // La couleur choisie donne le trait ; seule l'icône choisie garde son fond pastel
            let stateClasses = 'bg-transparent!'
            if (isSelected) {
              stateClasses = 'ring-2 ring-current ring-inset'
            }
            return (
              <button
                key={choice.key}
                type="button"
                aria-label={choice.label}
                aria-pressed={isSelected}
                onClick={() => onIconChange(choice.key)}
                className={`flex h-10.5 items-center justify-center rounded-full ${colorClasses} ${stateClasses}`}
              >
                <EnvelopeIconDrawing icon={choice.key} size={21} />
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold text-muted">Couleur</legend>
        <div className="flex justify-between">
          {ENVELOPE_COLORS.map((choice) => {
            const isSelected = choice.key === color
            // Un anneau de la couleur de la pastille, détaché par un petit espace
            let ringClasses = ''
            if (isSelected) {
              ringClasses = 'ring-2 ring-current ring-offset-2 ring-offset-surface'
            }
            return (
              <button
                key={choice.key}
                type="button"
                aria-label={choice.label}
                aria-pressed={isSelected}
                onClick={() => onColorChange(choice.key)}
                className={`flex size-8.5 items-center justify-center rounded-full ${choice.classes} ${ringClasses}`}
              >
                {/* Fond pastel avec, au centre, la couleur de l'icône (bg-current) */}
                <span className="size-3 rounded-full bg-current" />
              </button>
            )
          })}
        </div>
      </fieldset>
    </>
  )
}
