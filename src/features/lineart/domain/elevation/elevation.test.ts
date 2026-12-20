import { describe, expect, it } from "vitest";
import { wholePhoto } from "../maskOps";
import type { EdgeMask, GrayImage } from "../types";
import { axisRuns } from "./axisRuns";
import { drawElevation } from "./drawElevation";
import { fitSlopeField, rectify } from "./perspective";
import { groupBars, profilePeaks } from "./supportProfile";
import type { Quad } from "./types";

const WALL = 0.8;
const BODY = 0.15;
const DOOR = 0.45;
/** Within the app's working sizes (600 px and up). */
const SIZE = { width: 800, height: 600 } as const;
/**
 * Cabinet body and its four doors (two rows of two), as [left, top, right, bottom] in pixels. Frame and joints are 12 px
 * on a 640 px body, the proportion of a real 22 mm post on a 1200 mm cabinet.
 */
const BODY_BOX = [80, 60, 720, 540] as const;
const DOORS = [
  [92, 72, 394, 294],
  [406, 72, 708, 294],
  [92, 306, 394, 528],
  [406, 306, 708, 528],
] as const;
const EDGE_SETTINGS = { blurSigma: 1, sensitivity: 70, thickness: 0 } as const;

const inside = (x: number, y: number, [l, t, r, b]: readonly [number, number, number, number]): boolean => x >= l && x < r && y >= t && y < b;

/** A dark two-by-two cabinet with lighter doors on a light wall. */
const cabinet = (): GrayImage => ({
  ...SIZE,
  pixels: Float32Array.from({ length: SIZE.width * SIZE.height }, (_, i) => {
    const x = i % SIZE.width;
    const y = Math.floor(i / SIZE.width);
    if (DOORS.some((d) => inside(x, y, d))) return DOOR;
    return inside(x, y, BODY_BOX) ? BODY : WALL;
  }),
});

describe("fitSlopeField", () => {
  it("recovers a linear perspective field and ignores a stray line", () => {
    const base = 0.02;
    const rate = -0.0001;
    const lines = [0, 100, 200, 300].map((position) => ({ position, slope: base + rate * position, votes: 100 }));
    const field = fitSlopeField([...lines, { position: 150, slope: 0.15, votes: 30 }]);
    expect(field.base).toBeCloseTo(base, 4);
    expect(field.rate).toBeCloseTo(rate, 6);
  });
});

describe("rectify", () => {
  it("leaves an image unchanged when the quad is its own frame", () => {
    const image = cabinet();
    const frame: Quad = [
      [0, 0],
      [SIZE.width, 0],
      [SIZE.width, SIZE.height],
      [0, SIZE.height],
    ];
    const out = rectify(image, wholePhoto(SIZE), frame);
    expect(out.image.width).toBe(SIZE.width);
    const probe = 120 * SIZE.width + 100;
    expect(out.image.pixels[probe]).toBeCloseTo(image.pixels[probe] ?? 0);
  });
});

describe("axisRuns", () => {
  it("keeps a line whole on an image so small that the scaled gap is under a pixel", () => {
    const size = { width: 60, height: 20 } as const;
    const row = 10;
    const smallScale = 0.2;
    const pixelsOf = (f: (y: number) => number): ReadonlyArray<number> => Array.from({ length: size.width * size.height }, (_, i) => f(Math.floor(i / size.width)));
    const image: GrayImage = { ...size, pixels: Float32Array.from(pixelsOf((y) => (y < row ? BODY : WALL))) };
    const edges: EdgeMask = { ...size, pixels: Uint8Array.from(pixelsOf((y) => (y === row ? 1 : 0))) };
    const inner = size.width - 2;
    expect(axisRuns(edges, image, wholePhoto(size), "horizontal", smallScale)).toEqual([{ at: row, from: 1, to: inner, weight: inner }]);
  });
});

describe("support profile", () => {
  it("finds separated peaks and groups close lines into bars", () => {
    const profile = Float32Array.from([0, 5, 9, 5, 0, 0, 0, 7, 0, 0]);
    expect(profilePeaks(profile, 4, 2)).toEqual([2, 7]);
    expect(groupBars([10, 14, 40, 43, 47], 5)).toEqual([
      { from: 10, to: 14, lines: [10, 14] },
      { from: 40, to: 47, lines: [40, 43, 47] },
    ]);
  });
});

/** The furniture region as segmentation gives it: the body, grown by a few pixels. */
const REGION_GROW = 3;
const bodyRegion = (): EdgeMask => {
  const [l, t, r, b] = BODY_BOX;
  const grown = [l - REGION_GROW, t - REGION_GROW, r + REGION_GROW, b + REGION_GROW] as const;
  return { ...SIZE, pixels: Uint8Array.from({ length: SIZE.width * SIZE.height }, (_, i) => (inside(i % SIZE.width, Math.floor(i / SIZE.width), grown) ? 1 : 0)) };
};

describe("drawElevation", () => {
  it("reads a two-by-two cabinet as two bands split by a middle stile", () => {
    const { layout, lines } = drawElevation(cabinet(), EDGE_SETTINGS, bodyRegion());
    expect(layout.bands).toHaveLength(2);
    for (const band of layout.bands) expect(band.stiles).toHaveLength(3);
    expect(lines.pixels.some((v) => v === 1)).toBe(true);
  });
});
