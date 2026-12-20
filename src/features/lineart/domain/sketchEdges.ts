import { SENSITIVITY_SCALE, SKETCH } from "./constants";
import { gaussianBlur } from "./gaussianBlur";
import type { EdgeMask, GrayImage } from "./types";

export const sketchThreshold = (sensitivity: number): number =>
  SKETCH.thresholdBase * (1 - sensitivity / SENSITIVITY_SCALE) ** SKETCH.thresholdExponent + SKETCH.thresholdFloor;

/** Difference of Gaussians: marks the dark side of every edge, which reads like a pencil stroke. */
export const sketchEdges = (image: GrayImage, blurSigma: number, sensitivity: number): EdgeMask => {
  const narrowSigma = blurSigma * SKETCH.sigmaScale;
  const narrow = gaussianBlur(image, narrowSigma).pixels;
  const wide = gaussianBlur(image, narrowSigma * SKETCH.sigmaRatio).pixels;
  const threshold = sketchThreshold(sensitivity);
  const pixels = Uint8Array.from(narrow, (v, i) => (v - (wide[i] ?? 0) < -threshold ? 1 : 0));
  return { width: image.width, height: image.height, pixels };
};
