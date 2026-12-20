import { describe, expect, it } from "vitest";
import { composeDrawing, frontSegments } from "./composeDrawing";
import { drawingSvg, sheetFrame } from "./drawingSvg";
import { ALEX_WALL, AN1M, AN2M } from "./tikamoonAlex";

const WALL_WIDTH_MM = 2400;
const WALL_HEIGHT_MM = 850 + 600 + 600;
const SEGMENTS_PER_RECT = 4;
const BEVEL_DIAGONALS = 4;
const SVG_OPTIONS = { ink: "black", paper: "white", transparentBackground: false, dimensions: true } as const;

describe("Tikamoon Alex catalog", () => {
  it("matches the sizes on the maker's data sheet", () => {
    expect([AN1M.width, AN1M.depth, AN1M.height]).toEqual([1200, 410, 850]);
    expect([AN2M.width, AN2M.depth, AN2M.height]).toEqual([1200, 410, 600]);
  });

  it("has four drawers and four doors on the sideboard and four glazed doors on the cabinet", () => {
    expect(AN1M.fronts).toHaveLength(8);
    expect(AN2M.fronts).toHaveLength(4);
  });

  it("keeps every front inside its module and clear of the central post", () => {
    for (const m of [AN1M, AN2M]) {
      for (const { rect } of m.fronts) {
        expect(rect.left).toBeGreaterThanOrEqual(0);
        expect(rect.right).toBeLessThanOrEqual(m.width);
        expect(rect.bottom).toBeLessThanOrEqual(m.height);
        expect(rect.right <= 589 || rect.left >= 611).toBe(true);
      }
    }
  });
});

describe("composeDrawing", () => {
  it("stacks each column from the floor up and sets the columns side by side", () => {
    const d = composeDrawing(ALEX_WALL);
    expect([d.width, d.height]).toEqual([WALL_WIDTH_MM, WALL_HEIGHT_MM]);
    const firstColumn = d.placements.filter((p) => p.x === 0).map((p) => [p.module.id, p.y]);
    expect(firstColumn).toEqual([
      ["AN1M", 1200],
      ["AN2M", 600],
      ["AN2M", 0],
    ]);
    expect(d.circles).toHaveLength(2 * (AN1M.knobs.length + 2 * AN2M.knobs.length));
    for (const s of d.segments) {
      expect(Math.min(s.x1, s.x2)).toBeGreaterThanOrEqual(0);
      expect(Math.max(s.x1, s.x2)).toBeLessThanOrEqual(WALL_WIDTH_MM);
      expect(Math.max(s.y1, s.y2)).toBeLessThanOrEqual(WALL_HEIGHT_MM);
    }
  });

  it("draws a raised panel as nested outlines joined by bevel diagonals", () => {
    const door = { rect: { left: 0, top: 0, right: 200, bottom: 500 }, insets: [0, 16, 46], bevel: true };
    expect(frontSegments(door)).toHaveLength(3 * SEGMENTS_PER_RECT + BEVEL_DIAGONALS);
    expect(frontSegments({ ...door, bevel: false })).toHaveLength(3 * SEGMENTS_PER_RECT);
  });
});

describe("drawingSvg", () => {
  it("writes a millimetre sheet with the overall dimensions", () => {
    const d = composeDrawing(ALEX_WALL);
    const svg = drawingSvg(d, SVG_OPTIONS);
    const frame = sheetFrame(d, true);
    expect(svg).toContain(`viewBox="${frame.x} ${frame.y} ${frame.width} ${frame.height}"`);
    expect(svg).toContain(`>${WALL_WIDTH_MM}<`);
    expect(svg).toContain(`>${WALL_HEIGHT_MM}<`);
    expect(drawingSvg(d, { ...SVG_OPTIONS, dimensions: false })).not.toContain("<text");
  });
});
