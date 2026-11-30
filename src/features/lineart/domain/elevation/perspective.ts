import { ELEVATION } from "../constants";
import type { EdgeMask, GrayImage, Size } from "../types";
import type { AxisLine, Point, Quad, SlopeField } from "./types";

/**
 * Weighted least squares of slope against position, over lines with at least fieldMinVotesFrac of the strongest one's votes, refitted a few times without the lines that disagree (lines of
 * other objects, or of slanted furniture parts). Votes weigh long lines more.
 */
export const fitSlopeField = (lines: ReadonlyArray<AxisLine>): SlopeField => {
  // Only the strong lines (the furniture's long members) judge the perspective; short ones wobble.
  const strongest = lines.reduce((m, l) => Math.max(m, l.votes), 0);
  let used = lines.filter((l) => l.votes >= strongest * ELEVATION.fieldMinVotesFrac);
  let field: SlopeField = { base: 0, rate: 0 };
  for (let iteration = 0; iteration < ELEVATION.fieldIterations && used.length > 0; iteration++) {
    let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const { position: x, slope: y, votes: v } of used) {
      sw += v;
      sx += v * x;
      sy += v * y;
      sxx += v * x * x;
      sxy += v * x * y;
    }
    const det = sw * sxx - sx * sx;
    const rate = det > 0 ? (sw * sxy - sx * sy) / det : 0;
    const current: SlopeField = { base: (sy - rate * sx) / sw, rate };
    field = current;
    const residual = (l: AxisLine): number => Math.abs(l.slope - (current.base + current.rate * l.position));
    const sorted = used.map(residual).sort((a, b) => a - b);
    const limit = Math.max(ELEVATION.fieldOutlierFactor * (sorted[Math.floor(sorted.length / 2)] ?? 0), ELEVATION.fieldMinResidual);
    used = used.filter((l) => residual(l) <= limit);
  }
  return field;
};

/** Bounding box of the set pixels of a mask. */
const extent = (mask: EdgeMask): Readonly<{ left: number; top: number; right: number; bottom: number }> => {
  let left = mask.width, top = mask.height, right = 0, bottom = 0;
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (!mask.pixels[y * mask.width + x]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right >= left ? { left, top, right, bottom } : { left: 0, top: 0, right: mask.width - 1, bottom: mask.height - 1 };
};

/**
 * The furniture's front as a quadrilateral: the region's top and bottom bounds as horizontal lines and its side bounds as
 * vertical lines, each with the slope perspective gives it there, intersected at the corners.
 * Horizontal: y = p + (x - w/2)·s. Vertical: x = q + (y - h/2)·t.
 */
export const furnitureQuad = (region: EdgeMask, horizontal: SlopeField, vertical: SlopeField): Quad => {
  const { width: w, height: h } = region;
  const box = extent(region);
  const meet = (p: number, q: number): Point => {
    const s = horizontal.base + horizontal.rate * p;
    const t = vertical.base + vertical.rate * q;
    const y = (p + (q - (h / 2) * t - w / 2) * s) / (1 - s * t);
    return [q + (y - h / 2) * t, y];
  };
  return [meet(box.top, box.left), meet(box.top, box.right), meet(box.bottom, box.right), meet(box.bottom, box.left)];
};

const distance = (a: Point, b: Point): number => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Output size: the mean lengths of opposite sides (the true proportions are unknowable from one photo). */
export const rectifiedSize = (quad: Quad): Size => {
  const [tl, tr, br, bl] = quad;
  return { width: Math.max(1, Math.round((distance(tl, tr) + distance(bl, br)) / 2)), height: Math.max(1, Math.round((distance(tl, bl) + distance(tr, br)) / 2)) };
};

/** Projective map from the unit square onto the quad (Heckbert's square-to-quad). */
const squareToQuad = (quad: Quad): ((s: number, t: number) => Point) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = det ? (sx * dy2 - dx2 * sy) / det : 0;
  const k = det ? (dx1 * sy - sx * dy1) / det : 0;
  const [a, b, d, e] = [x1 - x0 + g * x1, x3 - x0 + k * x3, y1 - y0 + g * y1, y3 - y0 + k * y3];
  return (s, t) => {
    const z = g * s + k * t + 1;
    return [(a * s + b * t + x0) / z, (d * s + e * t + y0) / z];
  };
};

export type Rectified = Readonly<{ image: GrayImage; region: EdgeMask }>;

/** Resamples the quad of the photo (bilinear) and of the region (nearest) into an upright rectangle of rectifiedSize. */
export const rectify = (image: GrayImage, region: EdgeMask, quad: Quad): Rectified => {
  const { width: W, height: H } = rectifiedSize(quad);
  const { width: w, height: h, pixels: g } = image;
  const map = squareToQuad(quad);
  const pixels = new Float32Array(W * H);
  const inside = new Uint8Array(W * H);
  for (let v = 0; v < H; v++) {
    for (let u = 0; u < W; u++) {
      const [x, y] = map(u / W, v / H);
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      if (xi < 0 || yi < 0 || xi >= w - 1 || yi >= h - 1) continue;
      const fx = x - xi;
      const fy = y - yi;
      const i = yi * w + xi;
      const top = (g[i] ?? 0) * (1 - fx) + (g[i + 1] ?? 0) * fx;
      const bottom = (g[i + w] ?? 0) * (1 - fx) + (g[i + w + 1] ?? 0) * fx;
      pixels[v * W + u] = top * (1 - fy) + bottom * fy;
      inside[v * W + u] = region.pixels[Math.round(y) * w + Math.round(x)] ?? 0;
    }
  }
  return { image: { width: W, height: H, pixels }, region: { width: W, height: H, pixels: inside } };
};
