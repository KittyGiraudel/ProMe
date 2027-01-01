export type RectLike = {
  top: number
  right: number
  bottom: number
  left: number
  width?: number
  height?: number
}

export function rectsOverlap(a: RectLike, b: RectLike): boolean {
  return (
    a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right
  )
}

/** True when `rect` has a non-zero size and intersects the layout viewport. */
export function isRectVisibleInViewport(
  rect: RectLike,
  viewportWidth: number,
  viewportHeight: number
): boolean {
  const width = rect.width ?? rect.right - rect.left
  const height = rect.height ?? rect.bottom - rect.top
  if (width <= 0 || height <= 0) return false
  return rectsOverlap(rect, {
    top: 0,
    left: 0,
    right: viewportWidth,
    bottom: viewportHeight,
  })
}
