import { describe, expect, it } from 'vitest'
import { canManage, getRoleLabel } from './roles'

describe('canManage', () => {
  it('laisse gérer le gestionnaire et le co-gestionnaire', () => {
    expect(canManage('manager')).toBe(true)
    expect(canManage('co_manager')).toBe(true)
  })

  it('ne laisse pas gérer un simple membre', () => {
    expect(canManage('member')).toBe(false)
  })
})

describe('getRoleLabel', () => {
  it('donne le nom affiché de chaque rôle', () => {
    expect(getRoleLabel('manager')).toBe('gestionnaire')
    expect(getRoleLabel('co_manager')).toBe('co-gestionnaire')
    expect(getRoleLabel('member')).toBe('membre')
  })
})
