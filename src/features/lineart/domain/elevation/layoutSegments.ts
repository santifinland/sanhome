import type { Layout, PixelRect, Segment } from "./types";

const outline = (r: PixelRect): ReadonlyArray<Segment> => [
  { x1: r.left, y1: r.top, x2: r.right, y2: r.top },
  { x1: r.right, y1: r.top, x2: r.right, y2: r.bottom },
  { x1: r.left, y1: r.bottom, x2: r.right, y2: r.bottom },
  { x1: r.left, y1: r.top, x2: r.left, y2: r.bottom },
];

/** The layout as straight segments: rails across the whole box, each band's stiles down the band, every panel outlined. */
export const layoutSegments = (layout: Layout): ReadonlyArray<Segment> => {
  const { box } = layout;
  const rails = layout.rails.map((y): Segment => ({ x1: box.left, y1: y, x2: box.right, y2: y }));
  const bands = layout.bands.flatMap((band) => [
    ...band.stiles.flatMap((s) => s.lines.map((x): Segment => ({ x1: x, y1: band.top, x2: x, y2: band.bottom }))),
    ...band.panels.flatMap(outline),
  ]);
  return [...rails, ...bands];
};
