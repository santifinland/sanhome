import { SILHOUETTE } from "./constants";
import type { EdgeMask, Size } from "./types";

/** Separable square dilation with running counts: O(pixels) whatever the radius. */
export const dilateSquare = (mask: EdgeMask, radius: number): EdgeMask => {
  if (radius <= 0) return mask;
  const { width: w, height: h } = mask;
  const pass = (src: Uint8Array, length: number, lines: number, stride: number, step: number): Uint8Array => {
    const out = new Uint8Array(w * h);
    for (let line = 0; line < lines; line++) {
      const base = line * stride;
      let count = 0;
      for (let k = 0; k <= Math.min(radius, length - 1); k++) count += src[base + k * step] ?? 0;
      for (let k = 0; k < length; k++) {
        out[base + k * step] = count > 0 ? 1 : 0;
        const enter = k + radius + 1;
        const leave = k - radius;
        if (enter < length) count += src[base + enter * step] ?? 0;
        if (leave >= 0) count -= src[base + leave * step] ?? 0;
      }
    }
    return out;
  };
  return { width: w, height: h, pixels: pass(pass(mask.pixels, w, h, w, 1), h, w, 1, w) };
};

const invert = (mask: EdgeMask): EdgeMask => ({ ...mask, pixels: mask.pixels.map((v) => 1 - v) });

export const erodeSquare = (mask: EdgeMask, radius: number): EdgeMask => invert(dilateSquare(invert(mask), radius));

/** Sets every pixel the outside cannot reach (4-connected flood from the border). */
export const fillHoles = (mask: EdgeMask): EdgeMask => {
  const { width: w, height: h, pixels } = mask;
  const outside = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number): void => {
    if (!pixels[i] && !outside[i]) {
      outside[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
    const x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < w * (h - 1)) push(i + w);
  }
  return { width: w, height: h, pixels: outside.map((v) => 1 - v) };
};

/** Closes small gaps (glass, reflections) and fills enclosed holes, leaving one solid silhouette. */
export const solidify = (mask: EdgeMask, closeRadius: number): EdgeMask => fillHoles(erodeSquare(dilateSquare(mask, closeRadius), closeRadius));

/** Nearest-neighbour resampling to another size. */
export const resizeMask = (mask: EdgeMask, size: Size): EdgeMask => {
  const { width, height } = size;
  const pixels = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const sy = Math.min(mask.height - 1, Math.floor((y * mask.height) / height));
    for (let x = 0; x < width; x++) pixels[y * width + x] = mask.pixels[sy * mask.width + Math.min(mask.width - 1, Math.floor((x * mask.width) / width))] ?? 0;
  }
  return { width, height, pixels };
};

export const intersect = (a: EdgeMask, b: EdgeMask): EdgeMask => ({ ...a, pixels: a.pixels.map((v, i) => v & (b.pixels[i] ?? 0)) });

/** The model's raw furniture mask → the region to draw at working size: solid, slightly grown so its own outline is kept. */
export const furnitureRegion = (modelMask: EdgeMask, size: Size): EdgeMask =>
  dilateSquare(solidify(resizeMask(modelMask, size), SILHOUETTE.closeRadiusPx), SILHOUETTE.growPx);

/** A region covering the whole photo, for drawing before any furniture is selected. */
export const wholePhoto = (size: Size): EdgeMask => ({ ...size, pixels: new Uint8Array(size.width * size.height).fill(1) });
