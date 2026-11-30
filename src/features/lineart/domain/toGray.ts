import { CHANNEL_MAX, LUMA, RGBA_CHANNELS } from "./constants";
import type { GrayImage } from "./types";

/** RGBA bytes (as from ImageData) to 0..1 luminance. */
export const toGray = (rgba: Uint8ClampedArray, width: number, height: number): GrayImage => {
  const pixels = new Float32Array(width * height);
  for (let i = 0; i < pixels.length; i++) {
    const o = i * RGBA_CHANNELS;
    pixels[i] = (LUMA.r * (rgba[o] ?? 0) + LUMA.g * (rgba[o + 1] ?? 0) + LUMA.b * (rgba[o + 2] ?? 0)) / CHANNEL_MAX;
  }
  return { width, height, pixels };
};
