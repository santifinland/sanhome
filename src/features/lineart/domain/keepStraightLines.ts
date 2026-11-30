import { STRAIGHT } from "./constants";
import type { EdgeMask, GrayImage } from "./types";

const HALF_TURN_DEG = 180;
const QUARTER_TURN_DEG = 90;
const RAD_TO_DEG = HALF_TURN_DEG / Math.PI;
const DEG_TO_RAD = Math.PI / HALF_TURN_DEG;

/** Direction of the line through each edge pixel, in degrees 0..180 (perpendicular to the Sobel gradient). */
const lineDirections = (edges: EdgeMask, image: GrayImage): ReadonlyArray<readonly [number, number]> => {
  const { width: w, height: h } = edges;
  const g = image.pixels;
  const at = (i: number): number => g[i] ?? 0;
  const out: Array<readonly [number, number]> = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!edges.pixels[i]) continue;
      const gx = at(i - w + 1) + 2 * at(i + 1) + at(i + w + 1) - at(i - w - 1) - 2 * at(i - 1) - at(i + w - 1);
      const gy = at(i + w - 1) + 2 * at(i + w) + at(i + w + 1) - at(i - w - 1) - 2 * at(i - w) - at(i - w + 1);
      out.push([i, (Math.atan2(gy, gx) * RAD_TO_DEG + QUARTER_TURN_DEG + 2 * HALF_TURN_DEG) % HALF_TURN_DEG]);
    }
  }
  return out;
};

const angleGap = (a: number, b: number): number => {
  const d = Math.abs(a - b) % HALF_TURN_DEG;
  return Math.min(d, HALF_TURN_DEG - d);
};

/** Marks, in keep, the pixels of every run along direction angleDeg that spans at least minLength (gaps up to STRAIGHT.maxGapPx). */
const markRuns = (support: Uint8Array, keep: Uint8Array, w: number, h: number, angleDeg: number, minLength: number): void => {
  const dx = Math.cos(angleDeg * DEG_TO_RAD);
  const dy = Math.sin(angleDeg * DEG_TO_RAD);
  const alongX = Math.abs(dx) >= Math.abs(dy);
  const slope = alongX ? dy / dx : dx / dy;
  const length = alongX ? w : h;
  const across = alongX ? h : w;
  const overhang = Math.ceil(Math.abs(slope) * length);
  const run: number[] = [];
  for (let start = -overhang; start < across + overhang; start++) {
    let first = -1;
    let last = -1;
    const flush = (): void => {
      if (first >= 0 && last - first + 1 >= minLength) for (const p of run) keep[p] = 1;
      run.length = 0;
      first = -1;
    };
    for (let s = 0; s < length; s++) {
      const c = Math.round(start + s * slope);
      if (c < 0 || c >= across) continue;
      const i = alongX ? c * w + s : s * w + c;
      if (!support[i]) continue;
      if (first < 0 || s - last > STRAIGHT.maxGapPx) {
        flush();
        first = s;
      }
      last = s;
      run.push(i);
    }
    flush();
  }
};

/**
 * Keeps only edge pixels that belong to a straight stroke at least minLength long, in any direction.
 * A pixel counts for a direction only if its own edge runs that way too, so noise clumps never line up into runs.
 * Furniture is drawn with straight members; curved clutter, texture and grain are dropped.
 */
export const keepStraightLines = (edges: EdgeMask, image: GrayImage, minLength: number): EdgeMask => {
  const { width: w, height: h } = edges;
  const directions = lineDirections(edges, image);
  const keep = new Uint8Array(w * h);
  const support = new Uint8Array(w * h);
  for (let angle = 0; angle < HALF_TURN_DEG; angle += STRAIGHT.angleStepDeg) {
    const aligned = directions.filter(([, d]) => angleGap(d, angle) <= STRAIGHT.angleToleranceDeg).map(([i]) => i);
    // A one-pixel halo absorbs the staircase of a slightly slanted line.
    for (const i of aligned) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) support[i + dy * w + dx] = 1;
    markRuns(support, keep, w, h, angle, minLength);
    for (const i of aligned) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) support[i + dy * w + dx] = 0;
  }
  return { width: w, height: h, pixels: edges.pixels.map((v, i) => v & (keep[i] ?? 0)) };
};
