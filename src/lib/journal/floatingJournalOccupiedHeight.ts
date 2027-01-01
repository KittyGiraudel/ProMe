/** Viewport space from the top of the floating journal to the bottom edge. */
export function getFloatingJournalOccupiedHeight(
  editorTop: number,
  viewportHeight: number
): number {
  return Math.max(0, viewportHeight - editorTop)
}
