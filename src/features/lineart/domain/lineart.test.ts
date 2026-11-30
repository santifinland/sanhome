import { describe, expect, it } from "vitest";
import { cannyEdges, cannyThresholds } from "./cannyEdges";
import { DEFAULT_SETTINGS, INK, RGBA_CHANNELS, REFERENCE_AREA_PX } from "./constants";
import { gaussianBlur } from "./gaussianBlur";
import { paintMask } from "./paintMask";
import { removeSpeckles } from "./removeSpeckles";
import { sketchEdges } from "./sketchEdges";
import { thickenLines } from "./thickenLines";
import { toGray } from "./toGray";
import { speckleThreshold, traceLines } from "./traceLines";
import { dilateSquare, erodeSquare, fillHoles, resizeMask, wholePhoto } from "./maskOps";
import { boxBlur, boxRadiusFor } from "./boxBlur";
import { normalizeContrast } from "./normalizeContrast";
import { keepStraightLines } from "./keepStraightLines";
import type { EdgeMask, GrayImage } from "./types";
import { workingSize } from "./workingSize";

const SIDE = 40;
const BLACK = 0;
const WHITE = 1;
const MID_SENSITIVITY = 50;
const SIGMA = 1.4;

/** Left half black, right half white: a single vertical edge in the middle. */
const halfAndHalf = (): GrayImage => ({
  width: SIDE,
  height: SIDE,
  pixels: Float32Array.from({ length: SIDE * SIDE }, (_, i) => (i % SIDE < SIDE / 2 ? BLACK : WHITE)),
});

const flat = (): GrayImage => ({ width: SIDE, height: SIDE, pixels: new Float32Array(SIDE * SIDE).fill(WHITE) });

const maskOf = (width: number, height: number, on: ReadonlyArray<number>): EdgeMask => {
  const pixels = new Uint8Array(width * height);
  for (const i of on) pixels[i] = 1;
  return { width, height, pixels };
};

const count = (mask: EdgeMask): number => mask.pixels.reduce((n, v) => n + v, 0);
const columnsWithEdges = (mask: EdgeMask): Set<number> => new Set([...mask.pixels.keys()].filter((i) => mask.pixels[i]).map((i) => i % mask.width));

describe("toGray", () => {
  it("weights channels with BT.601 luma", () => {
    const rgba = Uint8ClampedArray.from([255, 255, 255, 255, 0, 0, 0, 255, 255, 0, 0, 255]);
    const gray = toGray(rgba, 3, 1).pixels;
    expect(gray[0]).toBeCloseTo(1);
    expect(gray[1]).toBe(0);
    expect(gray[2]).toBeCloseTo(0.299);
  });
});

describe("gaussianBlur", () => {
  it("keeps a flat image flat and preserves total brightness", () => {
    const out = gaussianBlur(flat(), SIGMA).pixels;
    expect(Math.min(...out)).toBeCloseTo(WHITE);
    expect(Math.max(...out)).toBeCloseTo(WHITE);
  });

  it("softens an edge without touching the far sides", () => {
    const out = gaussianBlur(halfAndHalf(), SIGMA).pixels;
    const row = SIDE * (SIDE / 2);
    expect(out[row]).toBeCloseTo(BLACK);
    expect(out[row + SIDE - 1]).toBeCloseTo(WHITE);
    expect(out[row + SIDE / 2 - 1]).toBeGreaterThan(BLACK);
    expect(out[row + SIDE / 2]).toBeLessThan(WHITE);
  });
});

describe("cannyEdges", () => {
  it("finds nothing on a flat image", () => {
    expect(count(cannyEdges(flat(), MID_SENSITIVITY))).toBe(0);
  });

  it("traces a thin line along a step edge", () => {
    const edges = cannyEdges(gaussianBlur(halfAndHalf(), SIGMA), MID_SENSITIVITY);
    const columns = columnsWithEdges(edges);
    expect(columns.size).toBeGreaterThan(0);
    expect(columns.size).toBeLessThanOrEqual(2);
    for (const x of columns) expect(Math.abs(x - SIDE / 2)).toBeLessThanOrEqual(1);
  });

  it("lowers its thresholds as sensitivity rises", () => {
    expect(cannyThresholds(90).high).toBeLessThan(cannyThresholds(10).high);
    expect(cannyThresholds(50).low).toBeLessThan(cannyThresholds(50).high);
  });
});

describe("sketchEdges", () => {
  it("marks only the dark side of an edge", () => {
    const edges = sketchEdges(halfAndHalf(), SIGMA * 2, MID_SENSITIVITY);
    const columns = columnsWithEdges(edges);
    expect(columns.size).toBeGreaterThan(0);
    for (const x of columns) expect(x).toBeLessThan(SIDE / 2);
  });
});

describe("removeSpeckles", () => {
  it("drops strokes smaller than the threshold and keeps the rest", () => {
    const width = 10;
    const dot = [55];
    const line = [0, 1, 2, 3, 4];
    const cleaned = removeSpeckles(maskOf(width, width, [...dot, ...line]), 3);
    expect(count(cleaned)).toBe(line.length);
    expect(cleaned.pixels[55]).toBe(0);
  });

  it("joins diagonal neighbours into one stroke but not across the row wrap", () => {
    const width = 10;
    // 9 is the last pixel of row 0 and 10 the first of row 1: adjacent indices, not adjacent pixels.
    const cleaned = removeSpeckles(maskOf(width, width, [9, 10]), 2);
    expect(count(cleaned)).toBe(0);
    expect(count(removeSpeckles(maskOf(width, width, [0, 11]), 2))).toBe(2);
  });
});

describe("thickenLines", () => {
  it("grows a point into a 3×3 square at radius 1", () => {
    expect(count(thickenLines(maskOf(5, 5, [12]), 1))).toBe(9);
  });

  it("leaves the mask alone at radius 0", () => {
    const mask = maskOf(5, 5, [12]);
    expect(thickenLines(mask, 0)).toBe(mask);
  });
});

describe("paintMask", () => {
  it("paints lines in ink and the rest as paper, optionally transparent", () => {
    const mask = maskOf(2, 1, [0]);
    const opaque = paintMask(mask, { blueInk: true, transparentBackground: false });
    expect([...opaque.slice(0, RGBA_CHANNELS)]).toEqual([INK.blueprint.r, INK.blueprint.g, INK.blueprint.b, 255]);
    expect([...opaque.slice(RGBA_CHANNELS)]).toEqual([255, 255, 255, 255]);
    expect(paintMask(mask, { blueInk: false, transparentBackground: true })[2 * RGBA_CHANNELS - 1]).toBe(0);
  });
});

describe("workingSize", () => {
  it("fits the longest side and never upscales", () => {
    expect(workingSize({ width: 4000, height: 3000 }, 1400)).toEqual({ width: 1400, height: 1050 });
    expect(workingSize({ width: 800, height: 600 }, 1400)).toEqual({ width: 800, height: 600 });
  });
});

describe("traceLines", () => {
  it("scales the speckle threshold with image area", () => {
    expect(speckleThreshold(40, 1400, 1000)).toBe(40);
    expect(speckleThreshold(40, 700, 500)).toBe(Math.round((40 * 700 * 500) / REFERENCE_AREA_PX));
  });

  it("draws the edge of a two-tone photo with every style", () => {
    for (const style of ["technical", "sketch", "both"] as const) {
      expect(count(traceLines(halfAndHalf(), { ...DEFAULT_SETTINGS, style, minSpecklePx: 0, minLinePx: 10 }, wholePhoto({ width: SIDE, height: SIDE })))).toBeGreaterThan(0);
    }
  });
});

describe("boxBlur", () => {
  it("keeps a flat image flat and smooths a step", () => {
    expect(Math.max(...boxBlur(flat(), 6).pixels)).toBeCloseTo(WHITE);
    const row = SIDE * (SIDE / 2);
    const out = boxBlur(halfAndHalf(), 3).pixels;
    expect(out[row + SIDE / 2 - 1]).toBeGreaterThan(BLACK);
    expect(out[row + SIDE / 2]).toBeLessThan(WHITE);
  });

  it("matches the requested sigma with three boxes, up to odd-width rounding", () => {
    const sigma = 6;
    const maxRelativeError = 0.2;
    const width = 2 * boxRadiusFor(sigma) + 1;
    const variance = (3 * (width * width - 1)) / 12;
    expect(Math.abs(variance - sigma * sigma) / (sigma * sigma)).toBeLessThan(maxRelativeError);
  });
});

describe("normalizeContrast", () => {
  it("makes a faint edge as strong as a bold one", () => {
    const faint = { ...halfAndHalf(), pixels: halfAndHalf().pixels.map((v) => 0.4 + v * 0.05) };
    const out = normalizeContrast(faint, 6, 1).pixels;
    const row = SIDE * (SIDE / 2);
    expect(Math.max(...out)).toBeCloseTo(1);
    expect((out[row + SIDE / 2 + 1] ?? 0) - (out[row + SIDE / 2 - 2] ?? 0)).toBeGreaterThan(0.5);
  });
});

describe("mask operations", () => {
  it("fills enclosed holes but not bays open to the border", () => {
    const ring = maskOf(5, 5, [6, 7, 8, 11, 13, 16, 17, 18]);
    expect(fillHoles(ring).pixels[12]).toBe(1);
    const bay = maskOf(5, 5, [6, 8, 11, 13, 16, 17, 18]);
    expect(fillHoles(bay).pixels[12]).toBe(0);
  });

  it("dilates and erodes by a square", () => {
    expect(count(dilateSquare(maskOf(7, 7, [24]), 2))).toBe(25);
    expect(count(erodeSquare(dilateSquare(maskOf(7, 7, [24]), 2), 2))).toBe(1);
  });

  it("resizes by nearest neighbour", () => {
    expect([...resizeMask(maskOf(2, 1, [1]), { width: 4, height: 2 }).pixels]).toEqual([0, 0, 1, 1, 0, 0, 1, 1]);
  });
});

describe("keepStraightLines", () => {
  it("keeps a long straight edge and drops a short wiggle", () => {
    const width = 60;
    const image: GrayImage = { width, height: width, pixels: Float32Array.from({ length: width * width }, (_, i) => (i % width < 30 ? BLACK : WHITE)) };
    const line = Array.from({ length: 50 }, (_, k) => (k + 5) * width + 30);
    const wiggle = [10 * width + 10, 11 * width + 11, 10 * width + 12, 11 * width + 13];
    const kept = keepStraightLines(maskOf(width, width, [...line, ...wiggle]), image, 30);
    expect(count(kept)).toBe(line.length);
  });
});
