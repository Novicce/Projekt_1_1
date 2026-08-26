import { describe, expect, it } from 'vitest'
import { formatPrice } from './money'

describe('formatPrice', () => {
  it('formats whole crowns without decimals', () => {
    expect(formatPrice(249900, 'czk')).toContain('2 499')
  })

  it('defaults to CZK when no currency is given', () => {
    expect(formatPrice(10000)).toMatch(/Kč/)
  })
})
