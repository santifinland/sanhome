import type { FrontDrawing, MmSegment } from "./types";

/**
 * SVG styling, in drawing millimetres (the viewBox is in mm, so these scale with the drawing):
 * strokes, the dimension lines' offset from the furniture and between rows, tick and text sizes, and the margin around.
 */
export const SVG_STYLE = {
  strokeMm: 2.5,
  dimensionStrokeMm: 1.5,
  dimensionOffsetMm: 90,
  dimensionRowMm: 110,
  tickMm: 16,
  textMm: 44,
  textGapMm: 14,
  marginMm: 40,
  dimensionMarginMm: 330,
  fontFamily: "Archivo Narrow, Arial Narrow, sans-serif",
} as const;

export type SvgOptions = Readonly<{ ink: string; paper: string; transparentBackground: boolean; dimensions: boolean }>;

type Dimension = Readonly<{ from: number; to: number; at: number; vertical: boolean }>;

const line = (s: MmSegment, width: number): string => `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke-width="${width}"/>`;

/** An architect's dimension: the line, slanted ticks at both ends and the length written alongside. */
const dimension = ({ from, to, at, vertical }: Dimension): string => {
  const t = SVG_STYLE.tickMm / 2;
  const w = SVG_STYLE.dimensionStrokeMm;
  const point = (along: number, across: number): readonly [number, number] => (vertical ? [across, along] : [along, across]);
  const seg = (a: readonly [number, number], b: readonly [number, number]): string => line({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, w);
  const tick = (p: number): string => seg(point(p - t, at + t), point(p + t, at - t));
  const mid = (from + to) / 2;
  const [tx, ty] = point(mid, at - SVG_STYLE.textGapMm);
  const rotate = vertical ? ` transform="rotate(-90 ${tx} ${ty})"` : "";
  const text = `<text x="${tx}" y="${ty}" font-size="${SVG_STYLE.textMm}" text-anchor="middle"${rotate} stroke="none">${Math.round(Math.abs(to - from))}</text>`;
  return seg(point(from, at), point(to, at)) + tick(from) + tick(to) + text;
};

/** Widths of each column below the drawing and the total below them; total height on the left; the last column's module heights on the right. */
const dimensions = (d: FrontDrawing): ReadonlyArray<Dimension> => {
  const below = d.height + SVG_STYLE.dimensionOffsetMm;
  const columnStarts = [...new Set(d.placements.map((p) => p.x))].sort((a, b) => a - b);
  const columns = columnStarts.map((x, k): Dimension => ({ from: x, to: columnStarts[k + 1] ?? d.width, at: below, vertical: false }));
  const lastX = columnStarts.at(-1) ?? 0;
  const stack = d.placements.filter((p) => p.x === lastX).map((p): Dimension => ({ from: p.y, to: p.y + p.module.height, at: d.width + SVG_STYLE.dimensionOffsetMm, vertical: true }));
  return [
    ...columns,
    { from: 0, to: d.width, at: below + SVG_STYLE.dimensionRowMm, vertical: false },
    { from: 0, to: d.height, at: -SVG_STYLE.dimensionOffsetMm, vertical: true },
    ...stack,
  ];
};

/** The front view as a standalone SVG document, scaled in millimetres. */
export type SheetFrame = Readonly<{ x: number; y: number; width: number; height: number }>;

/** The sheet around the drawing, in mm: a thin margin, or room for the dimensions on the sides and below. */
export const sheetFrame = (d: FrontDrawing, withDimensions: boolean): SheetFrame => {
  const margin = withDimensions ? SVG_STYLE.dimensionMarginMm : SVG_STYLE.marginMm;
  return { x: -margin, y: -SVG_STYLE.marginMm, width: d.width + 2 * margin, height: d.height + SVG_STYLE.marginMm + margin };
};

export const drawingSvg = (d: FrontDrawing, options: SvgOptions): string => {
  const { x, y, width: w, height: h } = sheetFrame(d, options.dimensions);
  const paper = options.transparentBackground ? "" : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${options.paper}"/>`;
  const body = d.segments.map((s) => line(s, SVG_STYLE.strokeMm)).join("");
  const knobs = d.circles.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${c.radius}" fill="none" stroke-width="${SVG_STYLE.strokeMm}"/>`).join("");
  const dims = options.dimensions ? dimensions(d).map(dimension).join("") : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}mm" height="${h}mm">` +
    paper +
    `<g stroke="${options.ink}" fill="${options.ink}" stroke-linecap="square" font-family="${SVG_STYLE.fontFamily}">${body}${knobs}${dims}</g></svg>`
  );
};
