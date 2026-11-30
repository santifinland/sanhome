import { boxBlur } from "./boxBlur";
import { CONTRAST } from "./constants";
import { gaussianBlur } from "./gaussianBlur";
import type { GrayImage } from "./types";

const map = (image: GrayImage, f: (v: number, i: number) => number): GrayImage => ({ ...image, pixels: image.pixels.map(f) });

/**
 * Makes faint edges as visible as strong ones, so dark furniture against a dark interior, or a corner washed out
 * by a lamp, still yields lines:
 *  1. log luminance turns brightness ratios into differences (an edge reads the same in shadow and in light);
 *  2. subtracting the local mean removes haze and uneven lighting;
 *  3. dividing by the local standard deviation equalises contrast, with a floor so flat noisy areas are not blown up.
 * Returns 0..1, ready for the edge detectors. localSigma sets the neighbourhood (pixels); smoothSigma (pixels) is
 * applied after normalising, to calm the grain.
 */
export const normalizeContrast = (image: GrayImage, localSigma: number, smoothSigma: number): GrayImage => {
  const logMin = Math.log(CONTRAST.logEpsilon);
  const logRange = Math.log(1 + CONTRAST.logEpsilon) - logMin;
  const log = gaussianBlur(
    map(image, (v) => (Math.log(v + CONTRAST.logEpsilon) - logMin) / logRange),
    CONTRAST.preBlurSigma,
  );
  const mean = boxBlur(log, localSigma).pixels;
  const detail = map(log, (v, i) => v - (mean[i] ?? 0));
  const variance = boxBlur(map(detail, (v) => v * v), localSigma).pixels;
  const normalized = gaussianBlur(
    map(detail, (v, i) => v / (Math.sqrt(Math.max(0, variance[i] ?? 0)) + CONTRAST.noiseFloor)),
    smoothSigma,
  );
  let low = Infinity;
  let high = -Infinity;
  for (const v of normalized.pixels) {
    low = Math.min(low, v);
    high = Math.max(high, v);
  }
  const span = high > low ? high - low : 1;
  return map(normalized, (v) => (v - low) / span);
};
