import { describe, expect, it } from 'vitest'
import { isRectVisibleInViewport, rectsOverlap } from './viewport'

describe('rectsOverlap', () => {
  it('returns true when rectangles share area', () => {
    expect(
      rectsOverlap(
        { top: 0, left: 0, bottom: 10, right: 10 },
        { top: 5, left: 5, bottom: 15, right: 15 }
      )
    ).toBe(true)
  })

  it('returns false when rectangles only touch an edge', () => {
    expect(
      rectsOverlap(
        { top: 0, left: 0, bottom: 10, right: 10 },
        { top: 10, left: 0, bottom: 20, right: 10 }
      )
    ).toBe(false)
  })
})

describe('isRectVisibleInViewport', () => {
  it('returns true when the rect is fully inside the viewport', () => {
    expect(
      isRectVisibleInViewport(
        { top: 10, left: 10, bottom: 40, right: 40, width: 30, height: 30 },
        100,
        100
      )
    ).toBe(true)
  })

  it('returns true when the rect is only partly in the viewport', () => {
    expect(
      isRectVisibleInViewport(
        { top: -10, left: 10, bottom: 20, right: 40, width: 30, height: 30 },
        100,
        100
      )
    ).toBe(true)
  })

  it('returns false when the rect is fully above the viewport', () => {
    expect(
      isRectVisibleInViewport(
        { top: -40, left: 10, bottom: -10, right: 40, width: 30, height: 30 },
        100,
        100
      )
    ).toBe(false)
  })

  it('returns false when the rect has no size', () => {
    expect(
      isRectVisibleInViewport(
        { top: 10, left: 10, bottom: 10, right: 10, width: 0, height: 0 },
        100,
        100
      )
    ).toBe(false)
  })
})
