import { describe, expect, it } from 'vitest'
import { HeartbeatIcon, PackageIcon } from '@phosphor-icons/react'
import { getEnvelopeColorClasses, getEnvelopeIcon } from './envelopeStyle'

describe('getEnvelopeIcon', () => {
  it("renvoie l'icône qui correspond au nom", () => {
    expect(getEnvelopeIcon('heartbeat').Icon).toBe(HeartbeatIcon)
  })

  it("renvoie l'icône « package » pour un nom inconnu", () => {
    expect(getEnvelopeIcon('licorne').Icon).toBe(PackageIcon)
  })
})

describe('getEnvelopeColorClasses', () => {
  it('renvoie les classes de la couleur demandée', () => {
    expect(getEnvelopeColorClasses('pink')).toContain('bg-pink-100')
  })

  it('renvoie le gris pour une couleur inconnue', () => {
    expect(getEnvelopeColorClasses('fluo')).toContain('bg-stone-200')
  })
})
