import type { Composition, Front, FrontDrawing, MmCircle, MmRect, MmSegment, ModuleSpec, Placement } from "./types";

const outline = (r: MmRect): ReadonlyArray<MmSegment> => [
  { x1: r.left, y1: r.top, x2: r.right, y2: r.top },
  { x1: r.right, y1: r.top, x2: r.right, y2: r.bottom },
  { x1: r.right, y1: r.bottom, x2: r.left, y2: r.bottom },
  { x1: r.left, y1: r.bottom, x2: r.left, y2: r.top },
];

const inset = (r: MmRect, by: number): MmRect => ({ left: r.left + by, top: r.top + by, right: r.right - by, bottom: r.bottom - by });

/** Nested outlines at each inset; with a bevel, diagonals from each corner of the second-to-last rectangle to the last. */
export const frontSegments = (front: Front): ReadonlyArray<MmSegment> => {
  const rects = front.insets.map((by) => inset(front.rect, by));
  const outer = rects.at(-2);
  const inner = rects.at(-1);
  const bevel =
    front.bevel && outer && inner
      ? [
          { x1: outer.left, y1: outer.top, x2: inner.left, y2: inner.top },
          { x1: outer.right, y1: outer.top, x2: inner.right, y2: inner.top },
          { x1: outer.right, y1: outer.bottom, x2: inner.right, y2: inner.bottom },
          { x1: outer.left, y1: outer.bottom, x2: inner.left, y2: inner.bottom },
        ]
      : [];
  return [...rects.flatMap(outline), ...bevel];
};

const moduleSegments = (m: ModuleSpec): ReadonlyArray<MmSegment> => [...m.members.flatMap(outline), ...m.lines, ...m.fronts.flatMap(frontSegments)];

const shift = (dx: number, dy: number) => ({
  segment: (s: MmSegment): MmSegment => ({ x1: s.x1 + dx, y1: s.y1 + dy, x2: s.x2 + dx, y2: s.y2 + dy }),
  circle: (c: MmCircle): MmCircle => ({ ...c, x: c.x + dx, y: c.y + dy }),
});

const columnHeight = (column: ReadonlyArray<ModuleSpec>): number => column.reduce((h, m) => h + m.height, 0);
const columnWidth = (column: ReadonlyArray<ModuleSpec>): number => Math.max(0, ...column.map((m) => m.width));

/**
 * Lays the columns side by side on a common floor, stacking each column's modules from the bottom up, and turns every
 * module into segments and knob circles in the composition's frame (mm, origin at the top-left of the tallest column).
 */
export const composeDrawing = (composition: Composition): FrontDrawing => {
  const height = Math.max(0, ...composition.columns.map(columnHeight));
  const placements = composition.columns.flatMap((column, k): ReadonlyArray<Placement> => {
    const x = composition.columns.slice(0, k).reduce((w, c) => w + columnWidth(c), 0);
    return column.map((module, level) => ({ module, x, y: height - columnHeight(column.slice(0, level + 1)) }));
  });
  return {
    width: composition.columns.reduce((w, c) => w + columnWidth(c), 0),
    height,
    placements,
    segments: placements.flatMap((p) => moduleSegments(p.module).map(shift(p.x, p.y).segment)),
    circles: placements.flatMap((p) => p.module.knobs.map(shift(p.x, p.y).circle)),
  };
};
