import { CANNY, SENSITIVITY_SCALE } from "./constants";
import type { EdgeMask, GrayImage } from "./types";

const HALF_TURN_DEG = 180;
const RAD_TO_DEG = HALF_TURN_DEG / Math.PI;
/** Gradient directions quantised to 0°, 45°, 90°, 135° (bin edges every 45°, centred on the axes). */
const DIRECTION_BOUNDS_DEG = [22.5, 67.5, 112.5, 157.5] as const;

const direction = (gx: number, gy: number): number => {
  const deg = (Math.atan2(gy, gx) * RAD_TO_DEG + HALF_TURN_DEG) % HALF_TURN_DEG;
  const [a, b, c, d] = DIRECTION_BOUNDS_DEG;
  return deg < a || deg >= d ? 0 : deg < b ? 1 : deg < c ? 2 : 3;
};

/** Hysteresis thresholds on normalised (0..1) gradient magnitude. */
export const cannyThresholds = (sensitivity: number): Readonly<{ high: number; low: number }> => {
  const high = CANNY.highBase * (1 - sensitivity / SENSITIVITY_SCALE) ** CANNY.highExponent + CANNY.highFloor;
  return { high, low: high * CANNY.lowRatio };
};

/** Canny edge detector on an already blurred image: Sobel gradient, non-maximum suppression, hysteresis. */
export const cannyEdges = (image: GrayImage, sensitivity: number): EdgeMask => {
  const { width: w, height: h, pixels: g } = image;
  const n = w * h;
  const at = (i: number): number => g[i] ?? 0;
  const magnitude = new Float32Array(n);
  const dir = new Uint8Array(n);
  let peak = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -at(i - w - 1) - 2 * at(i - 1) - at(i + w - 1) + at(i - w + 1) + 2 * at(i + 1) + at(i + w + 1);
      const gy = -at(i - w - 1) - 2 * at(i - w) - at(i - w + 1) + at(i + w - 1) + 2 * at(i + w) + at(i + w + 1);
      const m = Math.hypot(gx, gy);
      magnitude[i] = m;
      dir[i] = direction(gx, gy);
      peak = Math.max(peak, m);
    }
  }
  const neighbours = [
    [-1, 1],
    [-w - 1, w + 1],
    [-w, w],
    [-w + 1, w - 1],
  ] as const;
  const thin = new Float32Array(n);
  const scale = peak > 0 ? 1 / peak : 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const m = magnitude[i] ?? 0;
      const [before, after] = neighbours[dir[i] ?? 0] ?? neighbours[0];
      if (m >= (magnitude[i + before] ?? 0) && m >= (magnitude[i + after] ?? 0)) thin[i] = m * scale;
    }
  }
  const { high, low } = cannyThresholds(sensitivity);
  const edges = new Uint8Array(n);
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    if ((thin[i] ?? 0) >= high) {
      edges[i] = 1;
      stack.push(i);
    }
  }
  const ring = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
    for (const offset of ring) {
      const j = i + offset;
      if (j >= 0 && j < n && !edges[j] && (thin[j] ?? 0) >= low) {
        edges[j] = 1;
        stack.push(j);
      }
    }
  }
  return { width: w, height: h, pixels: edges };
};
