import { ELEVATION } from "../constants";
import type { EdgeMask } from "../types";
import { coverage, groupBars, profilePeaks, supportProfile } from "./supportProfile";
import type { AxisRun, Band, Bar, Layout, PixelRect } from "./types";

type Cell = Readonly<{ left: number; right: number }>;
type Insets = Readonly<{ left: Float32Array; right: Float32Array; top: Float32Array; bottom: Float32Array }>;
/** A band before its panels are known: where it is, its stiles and cells, and its cells' inset evidence. */
type BandFrame = Readonly<{ top: number; bottom: number; stiles: ReadonlyArray<Bar>; cells: ReadonlyArray<Cell>; insets: Insets }>;

/** First and last positions where the region covers at least edgeCoverFrac of the row (or column). */
const regionSpan = (region: EdgeMask, rows: boolean): readonly [number, number] => {
  const { width: w, height: h } = region;
  const count = rows ? h : w;
  const length = rows ? w : h;
  const filled = Array.from({ length: count }, (_, c) => {
    let n = 0;
    for (let s = 0; s < length; s++) n += region.pixels[rows ? c * w + s : s * w + c] ?? 0;
    return n >= length * ELEVATION.edgeCoverFrac;
  });
  const first = filled.indexOf(true);
  return first < 0 ? [0, count - 1] : [first, filled.lastIndexOf(true)];
};

/** Adds a single-line bar at the region's ends where no rail or stile was found near them (hidden by a chair, cut by the photo). */
const closeEnds = (bars: ReadonlyArray<Bar>, [start, end]: readonly [number, number], gap: number): ReadonlyArray<Bar> => {
  const first = bars[0];
  const last = bars.at(-1);
  const head = !first || first.from - start > gap ? [{ from: start, to: start, lines: [start] }] : [];
  const tail = !last || end - last.to > gap ? [{ from: end, to: end, lines: [end] }] : [];
  return [...head, ...bars, ...tail];
};

const median = (values: ReadonlyArray<number>): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/**
 * The stiles that divide a band: the outer ones always, inner ones seen over at least stileCover of the band's height,
 * and weakly seen ones (weakStileCover) when they split a cell that is oversizeCell times the band's usual width back
 * into regular cells: a lamp, a shadow or a chair hid them, the furniture's repetition says they are there.
 */
const bandStiles = (columns: ReadonlyArray<Bar>, verticals: ReadonlyArray<AxisRun>, top: number, bottom: number, snap: number): ReadonlyArray<Bar> => {
  const height = bottom - top;
  const seenWithin = (reach: number): ReadonlyArray<number> => columns.map((c) => coverage(verticals, c.from - reach, c.to + reach, top, bottom) / height);
  const seen = seenWithin(snap);
  // A hidden stile may also be a little off the line it follows elsewhere: look twice as far for its traces.
  const traces = seenWithin(2 * snap);
  const strong = columns.filter((_, k) => k === 0 || k === columns.length - 1 || (seen[k] ?? 0) >= ELEVATION.stileCover);
  const usual = median(strong.slice(1).map((c, k) => c.from - (strong[k]?.to ?? c.from)));
  return columns.filter((c, k) => {
    if (strong.includes(c)) return true;
    if ((traces[k] ?? 0) < ELEVATION.weakStileCover) return false;
    const left = strong.findLast((s) => s.to < c.from);
    const right = strong.find((s) => s.from > c.to);
    return !!left && !!right && right.from - left.to > usual * ELEVATION.oversizeCell;
  });
};

/**
 * How much line evidence sits at each inset from the nearer edge of the band's cells, per side, as the fraction of the
 * cell's side it covers averaged over the cells (1 = a full line in every cell).
 */
const cellInsets = (cells: ReadonlyArray<Cell>, top: number, bottom: number, horizontals: ReadonlyArray<AxisRun>, verticals: ReadonlyArray<AxisRun>): Insets => {
  const height = bottom - top;
  const depth = Math.max(1, Math.round(Math.min(height, ...cells.map((c) => c.right - c.left)) / 2));
  const insets = { left: new Float32Array(depth), right: new Float32Array(depth), top: new Float32Array(depth), bottom: new Float32Array(depth) };
  const add = (near: Float32Array, far: Float32Array, fromNear: number, fromFar: number, amount: number): void => {
    const [side, inset] = fromNear < fromFar ? [near, Math.round(fromNear)] : [far, Math.round(fromFar)];
    if (inset < depth) side[inset] = (side[inset] ?? 0) + amount;
  };
  for (const c of cells) {
    const width = c.right - c.left;
    for (const r of verticals) {
      if (r.at <= c.left || r.at >= c.right) continue;
      add(insets.left, insets.right, r.at - c.left, c.right - r.at, Math.max(0, Math.min(r.to, bottom) - Math.max(r.from, top)) / height / cells.length);
    }
    for (const r of horizontals) {
      if (r.at <= top || r.at >= bottom) continue;
      add(insets.top, insets.bottom, r.at - top, bottom - r.at, Math.max(0, Math.min(r.to, c.right) - Math.max(r.from, c.left)) / width / cells.length);
    }
  }
  return insets;
};

/** Bands with the same cells and a similar height are the same doors repeated: they share their evidence. */
const similar = (a: BandFrame, b: BandFrame, snap: number): boolean => {
  const ha = a.bottom - a.top;
  const hb = b.bottom - b.top;
  return (
    a.cells.length === b.cells.length &&
    Math.abs(ha - hb) <= ELEVATION.similarBandFrac * Math.max(ha, hb) &&
    a.cells.every((c, k) => Math.abs(c.left - (b.cells[k]?.left ?? Infinity)) <= snap && Math.abs(c.right - (b.cells[k]?.right ?? Infinity)) <= snap)
  );
};

/** Cell-weighted mean of the bands' inset evidence, over the depth they all share. */
const pool = (bands: ReadonlyArray<BandFrame>): Insets => {
  const total = bands.reduce((n, b) => n + b.cells.length, 0);
  const side = (key: keyof Insets): Float32Array => {
    const depth = Math.min(...bands.map((b) => b.insets[key].length));
    return Float32Array.from({ length: depth }, (_, i) => bands.reduce((sum, b) => sum + (b.insets[key][i] ?? 0) * b.cells.length, 0) / total);
  };
  return { left: side("left"), right: side("right"), top: side("top"), bottom: side("bottom") };
};

/**
 * The panels of every cell as nested rectangles: the k-th inset on each side makes the k-th rectangle. Doors are
 * symmetric, so a side with no evidence (in shadow, hidden) takes the opposite side's insets.
 */
const panels = (band: BandFrame, insets: Insets, scale: number): ReadonlyArray<PixelRect> => {
  const peaks = (p: Float32Array): ReadonlyArray<number> => {
    const smooth = Float32Array.from(p, (v, i) => (p[i - 1] ?? 0) + v + (p[i + 1] ?? 0));
    return profilePeaks(smooth, ELEVATION.insetCover, ELEVATION.insetSeparationPx * scale);
  };
  const either = (a: ReadonlyArray<number>, b: ReadonlyArray<number>): ReadonlyArray<number> => (a.length > 0 ? a : b);
  const [l, r, t, b] = [peaks(insets.left), peaks(insets.right), peaks(insets.top), peaks(insets.bottom)];
  const [left, right, top, bottom] = [either(l, r), either(r, l), either(t, b), either(b, t)];
  const levels = Math.min(left.length, right.length, top.length, bottom.length);
  const minSide = ELEVATION.minPanelPx * scale;
  return band.cells.flatMap((c) =>
    Array.from({ length: levels }, (_, k) => ({
      left: c.left + (left[k] ?? 0),
      right: c.right - (right[k] ?? 0),
      top: band.top + (top[k] ?? 0),
      bottom: band.bottom - (bottom[k] ?? 0),
    })).filter((p) => p.right - p.left >= minSide && p.bottom - p.top >= minSide),
  );
};

/**
 * Reads the furniture front as a grid. Rails are rows where horizontal lines span railFrac of the width, stiles columns
 * where vertical lines span railFrac of the height; close lines group into bars (mouldings). Rails cut the front into
 * bands, stiles cut each band into cells, and each band's cells are drawn with the panel insets most of them show.
 * Runs come from an upright (rectified) image of the given region; scale converts reference lengths to its pixels.
 */
export const furnitureLayout = (horizontals: ReadonlyArray<AxisRun>, verticals: ReadonlyArray<AxisRun>, region: EdgeMask, scale: number): Layout => {
  const { width: w, height: h } = region;
  const smooth = ELEVATION.profileSmoothPx * scale;
  const separation = ELEVATION.railSeparationPx * scale;
  const gap = Math.max(w, h) * ELEVATION.barGapFrac;
  const snap = ELEVATION.snapPx * scale;
  const rowBars = closeEnds(groupBars(profilePeaks(supportProfile(horizontals, h, smooth), w * ELEVATION.railFrac, separation), gap), regionSpan(region, true), gap);
  const columnBars = closeEnds(groupBars(profilePeaks(supportProfile(verticals, w, smooth), h * ELEVATION.railFrac, separation), gap), regionSpan(region, false), gap);
  const frames = rowBars.slice(1).map((below, k): BandFrame => {
    const top = rowBars[k]?.to ?? 0;
    const bottom = below.from;
    const stiles = bandStiles(columnBars, verticals, top, bottom, snap);
    const cells = stiles.slice(1).map((s, j) => ({ left: stiles[j]?.to ?? 0, right: s.from }));
    return { top, bottom, stiles, cells, insets: cellInsets(cells, top, bottom, horizontals, verticals) };
  });
  const bands: ReadonlyArray<Band> = frames.map((band) => ({
    top: band.top,
    bottom: band.bottom,
    stiles: band.stiles,
    panels: panels(band, pool(frames.filter((other) => similar(band, other, snap))), scale),
  }));
  return {
    box: { left: columnBars[0]?.from ?? 0, right: columnBars.at(-1)?.to ?? w - 1, top: rowBars[0]?.from ?? 0, bottom: rowBars.at(-1)?.to ?? h - 1 },
    rails: rowBars.flatMap((b) => b.lines),
    bands,
  };
};
