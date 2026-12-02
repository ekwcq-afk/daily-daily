/**
 * Size a canvas to its on-screen size × the device's pixel density, then scale
 * drawing so callers keep using their own logical coordinates (e.g. 360 × 360).
 * This keeps edges crisp on any screen instead of stretching a fixed bitmap.
 */
export function fitCanvas(cv: HTMLCanvasElement, logicalW: number, logicalH: number) {
  const ctx = cv.getContext("2d")!;
  const cssW = cv.clientWidth || logicalW;
  const dpr = Math.min(4, window.devicePixelRatio || 1);
  const pxW = Math.round(cssW * dpr);
  const pxH = Math.round((cssW * logicalH * dpr) / logicalW);
  if (cv.width !== pxW || cv.height !== pxH) {
    cv.width = pxW;
    cv.height = pxH;
  }
  const k = pxW / logicalW;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

/** Redraw when the canvas changes size (rotate, resize, zoom). */
export function onCanvasResize(cv: HTMLCanvasElement, redraw: () => void) {
  const ro = new ResizeObserver(() => redraw());
  ro.observe(cv);
  return () => ro.disconnect();
}
