import { useState } from 'react'
import { getSavedTheme, saveTheme, type ThemeChoice } from '../lib/theme'

/** Le choix entre clair, sombre, ou suivre le réglage du téléphone */
export function ThemePicker() {
  const [choice, setChoice] = useState<ThemeChoice>(getSavedTheme)

  function choose(newChoice: ThemeChoice) {
    saveTheme(newChoice)
    setChoice(newChoice)
  }

  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <div
        role="group"
        aria-label="Apparence"
        className="flex gap-1 rounded-lg bg-line p-1"
      >
        <ThemeButton
          label="Automatique"
          isSelected={choice === 'system'}
          onClick={() => choose('system')}
        />
        <ThemeButton
          label="Clair"
          isSelected={choice === 'light'}
          onClick={() => choose('light')}
        />
        <ThemeButton
          label="Sombre"
          isSelected={choice === 'dark'}
          onClick={() => choose('dark')}
        />
      </div>
      <p className="mt-2.5 text-sm text-muted">
        Automatique suit le réglage de ton téléphone. Ce choix ne vaut que pour cet
        appareil.
      </p>
    </section>
  )
}

type ThemeButtonProps = {
  label: string
  isSelected: boolean
  onClick: () => void
}

function ThemeButton({ label, isSelected, onClick }: ThemeButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={`h-10 flex-1 rounded-md text-[15px] font-semibold ${
        isSelected ? 'bg-surface text-ink shadow-sm' : 'text-muted'
      }`}
    >
      {label}
    </button>
  )
}
