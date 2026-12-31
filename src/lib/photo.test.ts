import { describe, expect, it } from 'vitest'
import { getCropSquare, getImageMove, getTwoFingers, normalizeAngle } from './photo'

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

describe('getImageMove', () => {
  it('ne change rien quand la photo est droite', () => {
    const move = getImageMove({ x: 10, y: 4 }, 0)
    expect(move.x).toBeCloseTo(10)
    expect(move.y).toBeCloseTo(4)
  })

  it('suit le sens de la photo tournée', () => {
    const quarterTurn = getImageMove({ x: 10, y: 4 }, 90)
    expect(quarterTurn.x).toBeCloseTo(4)
    expect(quarterTurn.y).toBeCloseTo(-10)

    const halfTurn = getImageMove({ x: 10, y: 4 }, 180)
    expect(halfTurn.x).toBeCloseTo(-10)
    expect(halfTurn.y).toBeCloseTo(-4)
  })

  it('accepte un angle libre', () => {
    const move = getImageMove({ x: 10, y: 0 }, 30)
    expect(move.x).toBeCloseTo(8.66)
    expect(move.y).toBeCloseTo(-5)
  })
})

describe('getTwoFingers', () => {
  it('donne le milieu, l’écart et l’angle des deux doigts', () => {
    const fingers = getTwoFingers({ x: 10, y: 20 }, { x: 10, y: 60 })
    expect(fingers).toEqual({ middle: { x: 10, y: 40 }, distance: 40, angle: 90 })
  })
})

describe('normalizeAngle', () => {
  it('garde un angle entre -180 et 180', () => {
    expect(normalizeAngle(45)).toBe(45)
    expect(normalizeAngle(190)).toBe(-170)
    expect(normalizeAngle(-190)).toBe(170)
  })
})
