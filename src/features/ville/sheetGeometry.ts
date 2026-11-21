// Tune the map movement here: 0.5 moves the map at half the speed of the header.
export const MAP_PARALLAX = 0.5;

// Share of the screen given to the map when the panel is at rest.
const MAP_SHARE = 5 / 9;
// Standard iOS tab bar, above the home indicator inset.
const TAB_BAR_HEIGHT = 49;
// The touch area of the panel follows the scroll in steps, to limit re-renders.
const TOUCH_STEP = 8;

type Input = {
  height: number;
  topInset: number;
  bottomInset: number;
  /** Space between the top safe area and the pinned header. */
  gap: number;
  barHeight: number;
  /** How far the header rests over the first row. */
  barOverlap: number;
};

export function sheetGeometry({ height, topInset, bottomInset, gap, barHeight, barOverlap }: Input) {
  const mapHeight = Math.round(height * MAP_SHARE);
  const restingHeaderY = mapHeight - (barHeight - barOverlap);
  const pinnedHeaderY = topInset + gap;
  const collapseDistance = Math.max(0, restingHeaderY - pinnedHeaderY);
  const viewportHeight = Math.max(0, height - pinnedHeaderY);

  return {
    mapHeight,
    restingHeaderY,
    pinnedHeaderY,
    collapseDistance,
    viewportHeight,
    // A short list still fills the panel, so the header can always reach its pinned position.
    bodyMinHeight: Math.max(0, viewportHeight - (barHeight - barOverlap)),
    bottomClearance: bottomInset + TAB_BAR_HEIGHT,
  };
}

/**
 * Where a released drag must settle, or null to leave it to native momentum.
 * `target` is where momentum would stop, so it already accounts for the swipe velocity.
 */
export function settleOffset(target: number, collapseDistance: number): number | null {
  if (target <= 0 || target >= collapseDistance) return null;
  return target < collapseDistance / 2 ? 0 : collapseDistance;
}

/** Scroll offset used to place the top of the panel's touch area. */
export function touchOffset(offset: number, collapseDistance: number): number {
  if (offset <= 0) return 0;
  if (offset >= collapseDistance) return collapseDistance;
  return Math.round(offset / TOUCH_STEP) * TOUCH_STEP;
}
