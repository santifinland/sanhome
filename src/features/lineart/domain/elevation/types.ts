/** Image axes: a horizontal line runs along x, a vertical one along y. */
export type Axis = "horizontal" | "vertical";

export type Point = readonly [number, number];

/** Four corners in pixels, clockwise from the top-left. */
export type Quad = readonly [Point, Point, Point, Point];

/** A rectangle in pixels of some image (edges inclusive). */
export type PixelRect = Readonly<{ left: number; top: number; right: number; bottom: number }>;

/**
 * A straight line close to an image axis: its offset across the axis where it crosses the image centre, its slope
 * (pixels across per pixel along) and how many edge pixels voted for it.
 */
export type AxisLine = Readonly<{ position: number; slope: number; votes: number }>;

/** Perspective makes parallel furniture lines converge: their slope changes linearly with position, slope = base + rate * position. */
export type SlopeField = Readonly<{ base: number; rate: number }>;

/** Edge evidence along an axis: on row (or column) `at`, from `from` to `to` along it, backed by `weight` edge pixels. */
export type AxisRun = Readonly<{ at: number; from: number; to: number; weight: number }>;

/** A rail or stile: the parallel lines (mouldings, joints) that sit close together, spanning from..to across them. */
export type Bar = Readonly<{ from: number; to: number; lines: ReadonlyArray<number> }>;

/** A horizontal strip of the furniture between two rails, split by stiles into cells, each drawn with its panels. */
export type Band = Readonly<{ top: number; bottom: number; stiles: ReadonlyArray<Bar>; panels: ReadonlyArray<PixelRect> }>;

/** The furniture front as drawn: outer box, the lines of every rail, and the bands between them. */
export type Layout = Readonly<{ box: PixelRect; rails: ReadonlyArray<number>; bands: ReadonlyArray<Band> }>;

export type Segment = Readonly<{ x1: number; y1: number; x2: number; y2: number }>;
