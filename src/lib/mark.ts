/**
 * The Canvas Digital mark as geometry.
 *
 * The monogram is two interlocking brackets: a yellow "C" (top bar, upright,
 * slanted foot) and a white "D" (slanted lintel, upright, base and stub). Read
 * together they are a picture frame around an empty canvas, and that reading
 * drives the whole homepage: the mark is the aperture every scene passes through.
 *
 * Coordinates come straight from /public/logo/logo-mark.svg (Illustrator
 * export, user units). Nothing here is redrawn by eye.
 */

export type Pt = readonly [number, number];

/** Tight bounds of the mark in its own units. */
export const MARK = { x: 149.5, y: 6, w: 260.3, h: 228.5 } as const;
export const MARK_CENTER: Pt = [MARK.x + MARK.w / 2, MARK.y + MARK.h / 2];

/** Individual pieces as SVG path data, grouped by letter. */
export const MARK_PIECES = {
  c: [
    "M149.8,6L312.8,6L297.3,45.4L149.8,45.4Z", // top bar (slanted end)
    "M149.5,11.8h41.9v150.1h-41.9Z", // upright
    "M149.8,128.1L240.9,128.1L266.2,168.7L149.8,168.7Z", // foot (slanted end)
  ],
  d: [
    "M258.1,58.1L409.5,58.1L409.5,102L310.8,102Z", // lintel (slanted start)
    "M364.5,58.6h45.3v175.9h-45.3Z", // upright
    "M233.7,187.1h175.8v47.1h-175.8Z", // base
    "M281.2,232.7h-47.6l1-121.1l46.6,30.5Z", // stub
  ],
} as const;

/**
 * Outer silhouette: the union of the two brackets' boxes, keeping the C's
 * signature slant. Used as a solid "window" (clip-path / SVG cut-out).
 */
export const SILHOUETTE: Pt[] = [
  [149.8, 6],
  [312.8, 6],
  [297.3, 45.4],
  [297.3, 58.1],
  [409.5, 58.1],
  [409.5, 234.5],
  [233.7, 234.5],
  [233.7, 168.7],
  [149.8, 168.7],
];

export const SILHOUETTE_PATH = `M${SILHOUETTE.map((p) => p.join(",")).join("L")}Z`;

/** Points of interest used as zoom anchors. */
export const ANCHORS = {
  /** Lower-right pocket of negative space between the brackets. */
  gap: [322, 146] as Pt,
  /** Upper-left pocket of negative space. */
  gapUpper: [224, 86] as Pt,
  /** The D's upright — a solid stroke you can fly into. */
  stroke: [387, 150] as Pt,
  /** Deep inside the silhouette (safe centre for expanding the window). */
  core: [300, 140] as Pt,
} as const;

/**
 * The C's slant, as a ratio of horizontal run to vertical rise
 * (312.8 → 297.3 over 6 → 45.4). Transitions reuse it for their seams so a
 * split screen is cut at exactly the logo's angle.
 */
export const SLANT = (312.8 - 297.3) / (45.4 - 6);

/* -------------------------------------------------------------------------- */
/* Camera maths: a "camera" is a mark-space point held at the viewport centre */
/* plus a zoom (screen px per mark unit).                                     */
/* -------------------------------------------------------------------------- */

export type Camera = { px: number; py: number; k: number };

/** Camera that fits the whole mark into `rect` (viewport coordinates). */
export function cameraForRect(rect: DOMRect | { left: number; top: number; width: number; height: number }, vw: number, vh: number): Camera {
  const k = Math.min(rect.width / MARK.w, rect.height / MARK.h);
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return {
    k,
    px: MARK_CENTER[0] + (vw / 2 - cx) / k,
    py: MARK_CENTER[1] + (vh / 2 - cy) / k,
  };
}

/** Camera that fills the viewport from inside a feature of the mark. */
export function cameraInside(anchor: Pt, vw: number, vh: number, coverUnits = 2): Camera {
  return { px: anchor[0], py: anchor[1], k: Math.max(vw, vh) / coverUnits };
}

/**
 * Interpolate two cameras. Zoom is interpolated geometrically so the motion
 * reads as a constant-speed dolly rather than a lurch at the end.
 */
export function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  // Moving the centre point linearly in 1/k makes the pair of cameras behave
  // like one zoom about a single fixed screen point: no drift, no swing.
  const k = a.k * Math.pow(b.k / a.k, t);
  const s = a.k === b.k ? t : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
  return { k, px: a.px + (b.px - a.px) * s, py: a.py + (b.py - a.py) * s };
}

export function viewBoxFor(cam: Camera, vw: number, vh: number): string {
  const w = vw / cam.k;
  const h = vh / cam.k;
  return `${cam.px - w / 2} ${cam.py - h / 2} ${w} ${h}`;
}

/** CSS polygon() of the silhouette as seen through `cam`, for clip-path. */
export function silhouetteClip(cam: Camera, vw: number, vh: number): string {
  const pts = SILHOUETTE.map(
    ([x, y]) => `${((x - cam.px) * cam.k + vw / 2).toFixed(1)}px ${((y - cam.py) * cam.k + vh / 2).toFixed(1)}px`,
  );
  return `polygon(${pts.join(",")})`;
}

/* -------------------------------------------------------------------------- */
/* Dolly: drives a MarkAperture's viewBox between two cameras.                */
/* -------------------------------------------------------------------------- */

export type Dolly = {
  /** Tween these: t = 0..1 along the move, ox / oy = pointer drift in mark units. */
  state: { t: number; ox: number; oy: number };
  render: () => void;
  /** Re-read layout (call on ScrollTrigger refresh / resize). */
  measure: () => void;
};

export function apertureDolly(
  svg: SVGSVGElement,
  from: (w: number, h: number) => Camera,
  to: (w: number, h: number) => Camera,
): Dolly {
  let w = 1;
  let h = 1;
  let a: Camera = { px: MARK_CENTER[0], py: MARK_CENTER[1], k: 1 };
  let b = a;
  const state = { t: 0, ox: 0, oy: 0 };

  const render = () => {
    const cam = lerpCamera(a, b, state.t);
    // Pointer drift fades out as the camera commits to the move.
    const drift = 1 - Math.min(1, state.t * 3);
    cam.px += state.ox * drift;
    cam.py += state.oy * drift;
    svg.setAttribute("viewBox", viewBoxFor(cam, w, h));
  };

  const measure = () => {
    const r = svg.getBoundingClientRect();
    w = r.width || window.innerWidth;
    h = r.height || window.innerHeight;
    a = from(w, h);
    b = to(w, h);
    render();
  };

  measure();
  return { state, render, measure };
}

/** Camera fitting the mark into an element, measured relative to the aperture SVG. */
export function cameraForElement(slot: Element, svg: Element): Camera {
  const s = slot.getBoundingClientRect();
  const r = svg.getBoundingClientRect();
  return cameraForRect({ left: s.left - r.left, top: s.top - r.top, width: s.width, height: s.height }, r.width, r.height);
}
