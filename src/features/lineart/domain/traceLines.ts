import { cannyEdges } from "./cannyEdges";
import { CONTRAST, REFERENCE_AREA_PX, REFERENCE_SIDE_PX } from "./constants";
import { keepStraightLines } from "./keepStraightLines";
import { intersect } from "./maskOps";
import { normalizeContrast } from "./normalizeContrast";
import { removeSpeckles } from "./removeSpeckles";
import { sketchEdges } from "./sketchEdges";
import { thickenLines } from "./thickenLines";
import type { EdgeMask, GrayImage, LineSettings } from "./types";

const union = (a: EdgeMask, b: EdgeMask): EdgeMask => ({ ...a, pixels: a.pixels.map((v, i) => v | (b.pixels[i] ?? 0)) });

const detect = (image: GrayImage, s: LineSettings): EdgeMask => {
  const technical = (): EdgeMask => cannyEdges(image, s.sensitivity);
  const sketch = (): EdgeMask => sketchEdges(image, s.blurSigma, s.sensitivity);
  return s.style === "technical" ? technical() : s.style === "sketch" ? sketch() : union(technical(), sketch());
};

/** Lengths are set for a reference-sized image; scale them by the longest side so they mean the same at any resolution. */
export const lengthScale = (width: number, height: number): number => Math.max(width, height) / REFERENCE_SIDE_PX;

/** The speckle threshold is an area: scale it by pixel count. */
export const speckleThreshold = (minSpecklePx: number, width: number, height: number): number =>
  Math.round((minSpecklePx * width * height) / REFERENCE_AREA_PX);

/**
 * Full pipeline: grayscale photo → line mask, drawn only inside region (the furniture, or the whole photo).
 * Contrast is normalised first so dark or washed-out parts of the furniture draw as clearly as the rest.
 */
export const traceLines = (image: GrayImage, settings: LineSettings, region: EdgeMask): EdgeMask => {
  const scale = lengthScale(image.width, image.height);
  const normalized = normalizeContrast(image, CONTRAST.localSigmaPx * scale, settings.blurSigma);
  const inside = intersect(detect(normalized, settings), region);
  const straight = settings.straightOnly ? keepStraightLines(inside, normalized, Math.round(settings.minLinePx * scale)) : inside;
  return thickenLines(removeSpeckles(straight, speckleThreshold(settings.minSpecklePx, image.width, image.height)), settings.thickness);
};
