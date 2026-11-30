import { GAUSSIAN_RADIUS_SIGMAS } from "./constants";
import type { GrayImage } from "./types";

const kernel = (sigma: number): Float32Array => {
  const radius = Math.ceil(sigma * GAUSSIAN_RADIUS_SIGMAS);
  const weights = Float32Array.from({ length: 2 * radius + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const total = weights.reduce((sum, w) => sum + w, 0);
  return weights.map((w) => w / total);
};

const clamp = (value: number, max: number): number => (value < 0 ? 0 : value > max ? max : value);

/** Separable Gaussian blur with clamped edges; returns a new image. */
export const gaussianBlur = (image: GrayImage, sigma: number): GrayImage => {
  const { width, height, pixels } = image;
  const weights = kernel(sigma);
  const radius = (weights.length - 1) / 2;
  const horizontal = new Float32Array(width * height);
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) acc += (pixels[row + clamp(x + k, width - 1)] ?? 0) * (weights[k + radius] ?? 0);
      horizontal[row + x] = acc;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) acc += (horizontal[clamp(y + k, height - 1) * width + x] ?? 0) * (weights[k + radius] ?? 0);
      out[y * width + x] = acc;
    }
  }
  return { width, height, pixels: out };
};
