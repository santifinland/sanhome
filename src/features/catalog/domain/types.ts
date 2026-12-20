/** All catalog geometry is in millimetres, x to the right and y downwards from a module's top-left corner. */

export type MmRect = Readonly<{ left: number; top: number; right: number; bottom: number }>;

export type MmSegment = Readonly<{ x1: number; y1: number; x2: number; y2: number }>;

export type MmCircle = Readonly<{ x: number; y: number; radius: number }>;

/**
 * A door or drawer front: its outline, then nested rectangles at each inset from it (mouldings, the glass or the panel).
 * A raised panel's bevel joins the corners of its last two rectangles with diagonals.
 */
export type Front = Readonly<{ rect: MmRect; insets: ReadonlyArray<number>; bevel: boolean }>;

/** One catalog piece as its maker draws it from the front. */
export type ModuleSpec = Readonly<{
  id: string;
  name: string;
  width: number;
  height: number;
  depth: number;
  /** Carcass members (top, sides, posts, rails), each drawn as its outline. */
  members: ReadonlyArray<MmRect>;
  /** Single lines such as mouldings along the top or the base. */
  lines: ReadonlyArray<MmSegment>;
  fronts: ReadonlyArray<Front>;
  knobs: ReadonlyArray<MmCircle>;
}>;

/** Side-by-side columns of modules stacked bottom to top. */
export type Composition = Readonly<{ name: string; columns: ReadonlyArray<ReadonlyArray<ModuleSpec>> }>;

/** Where a module sits in a composition's front view. */
export type Placement = Readonly<{ module: ModuleSpec; x: number; y: number }>;

/** A composition as plain geometry, ready to render. */
export type FrontDrawing = Readonly<{
  width: number;
  height: number;
  placements: ReadonlyArray<Placement>;
  segments: ReadonlyArray<MmSegment>;
  circles: ReadonlyArray<MmCircle>;
}>;
