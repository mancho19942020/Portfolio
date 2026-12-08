export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type View = Point & { scale: number };
export type Geometry = { viewport: Size; fit: Size };

export const MIN_SCALE = 1;
export const MAX_SCALE = 16;
export const FIT_VIEW: View = { x: 0, y: 0, scale: MIN_SCALE };

export function fitImage(natural: Size, viewport: Size, padding = 12): Size {
  if (!natural.width || !natural.height || !viewport.width || !viewport.height) {
    return { width: 0, height: 0 };
  }
  const inset = Math.min(padding, viewport.width / 4, viewport.height / 4);
  const ratio = Math.min(
    (viewport.width - inset * 2) / natural.width,
    (viewport.height - inset * 2) / natural.height,
  );
  return { width: natural.width * ratio, height: natural.height * ratio };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function boundView(view: View, { viewport, fit }: Geometry): View {
  const scale = clamp(view.scale, MIN_SCALE, MAX_SCALE);
  const xLimit = Math.max(0, (fit.width * scale - viewport.width) / 2);
  const yLimit = Math.max(0, (fit.height * scale - viewport.height) / 2);
  return {
    scale,
    x: xLimit ? clamp(view.x, -xLimit, xLimit) : 0,
    y: yLimit ? clamp(view.y, -yLimit, yLimit) : 0,
  };
}

export function panView(view: View, delta: Point, geometry: Geometry): View {
  return boundView({ scale: view.scale, x: view.x + delta.x, y: view.y + delta.y }, geometry);
}

// Stage-centred coordinates. Keep the image pixel under `from` beneath `to`
// after scaling; two different anchors also support pinch translation.
export function zoomView(view: View, requested: number, from: Point, to: Point, geometry: Geometry): View {
  const scale = clamp(requested, MIN_SCALE, MAX_SCALE);
  if (scale === MIN_SCALE) return FIT_VIEW;
  const ratio = scale / view.scale;
  return boundView({
    scale,
    x: to.x - (from.x - view.x) * ratio,
    y: to.y - (from.y - view.y) * ratio,
  }, geometry);
}

// Keep the same image-relative centre on viewport resize/orientation changes.
export function resizeView(view: View, previousFit: Size, geometry: Geometry): View {
  const ratio = previousFit.width ? geometry.fit.width / previousFit.width : 1;
  return boundView({ scale: view.scale, x: view.x * ratio, y: view.y * ratio }, geometry);
}
