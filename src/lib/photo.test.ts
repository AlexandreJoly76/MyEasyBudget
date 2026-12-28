import { describe, expect, it } from 'vitest'
import { getCropSquare } from './photo'

describe('getCropSquare', () => {
  it('garde le plus grand carré au centre quand on ne touche à rien', () => {
    const square = getCropSquare(400, 300, { x: 200, y: 150 }, 1)
    expect(square).toEqual({ x: 50, y: 0, size: 300 })
  })

  it('garde un carré plus petit quand on zoome', () => {
    const square = getCropSquare(400, 300, { x: 200, y: 150 }, 2)
    expect(square).toEqual({ x: 125, y: 75, size: 150 })
  })

  it('suit le point choisi', () => {
    const square = getCropSquare(400, 300, { x: 180, y: 150 }, 1)
    expect(square).toEqual({ x: 30, y: 0, size: 300 })
  })

  it('s’arrête contre les bords de l’image', () => {
    const topLeft = getCropSquare(400, 300, { x: -50, y: -50 }, 2)
    expect(topLeft).toEqual({ x: 0, y: 0, size: 150 })

    const bottomRight = getCropSquare(400, 300, { x: 900, y: 900 }, 2)
    expect(bottomRight).toEqual({ x: 250, y: 150, size: 150 })
  })
})
