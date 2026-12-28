import { describe, expect, it } from 'vitest'
import { getCenterSquare } from './photo'

describe('getCenterSquare', () => {
  it('coupe les côtés d’une photo en largeur', () => {
    expect(getCenterSquare(400, 300)).toEqual({ x: 50, y: 0, size: 300 })
  })

  it('coupe le haut et le bas d’une photo en hauteur', () => {
    expect(getCenterSquare(300, 400)).toEqual({ x: 0, y: 50, size: 300 })
  })

  it('garde une photo carrée en entier', () => {
    expect(getCenterSquare(200, 200)).toEqual({ x: 0, y: 0, size: 200 })
  })
})
