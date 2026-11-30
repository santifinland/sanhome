import type { GrayImage } from "./types";

/** Number of box passes; three already match a Gaussian within a few percent. */
const BOX_PASSES = 3;

/** Box radius whose BOX_PASSES-fold repetition has variance sigma² (a box of width w has variance (w² - 1) / 12). */
export const boxRadiusFor = (sigma: number): number => Math.max(1, Math.round((Math.sqrt((12 * sigma * sigma) / BOX_PASSES + 1) - 1) / 2));

const boxPass = (src: Float32Array, dst: Float32Array, length: number, lines: number, stride: number, step: number, radius: number): void => {
  const width = 2 * radius + 1;
  for (let line = 0; line < lines; line++) {
    const base = line * stride;
    const at = (k: number): number => src[base + Math.min(length - 1, Math.max(0, k)) * step] ?? 0;
    let acc = 0;
    for (let k = -radius; k <= radius; k++) acc += at(k);
    for (let k = 0; k < length; k++) {
      dst[base + k * step] = acc / width;
      acc += at(k + radius + 1) - at(k - radius);
    }
  }
};

/** Gaussian blur approximated by repeated box filters: O(pixels) whatever the sigma, for large neighbourhoods. */
export const boxBlur = (image: GrayImage, sigma: number): GrayImage => {
  const { width, height } = image;
  const radius = boxRadiusFor(sigma);
  const a = Float32Array.from(image.pixels);
  const b = new Float32Array(width * height);
  for (let pass = 0; pass < BOX_PASSES; pass++) {
    boxPass(a, b, width, height, width, 1, radius);
    boxPass(b, a, height, width, 1, width, radius);
  }
  return { width, height, pixels: a };
};
