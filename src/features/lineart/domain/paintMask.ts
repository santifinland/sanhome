import { ALPHA_CLEAR, ALPHA_OPAQUE, INK, RGBA_CHANNELS } from "./constants";
import type { EdgeMask, LineSettings } from "./types";

/** Line mask → RGBA bytes ready for ImageData. */
export const paintMask = (mask: EdgeMask, settings: Pick<LineSettings, "blueInk" | "transparentBackground">): Uint8ClampedArray<ArrayBuffer> => {
  const ink = settings.blueInk ? INK.blueprint : INK.black;
  const paper = INK.paper;
  const paperAlpha = settings.transparentBackground ? ALPHA_CLEAR : ALPHA_OPAQUE;
  const out = new Uint8ClampedArray(mask.pixels.length * RGBA_CHANNELS);
  // Plain indexed writes: this runs once per pixel (millions), so no per-pixel allocations.
  for (let i = 0, o = 0; i < mask.pixels.length; i++, o += RGBA_CHANNELS) {
    const on = mask.pixels[i] === 1;
    const c = on ? ink : paper;
    out[o] = c.r;
    out[o + 1] = c.g;
    out[o + 2] = c.b;
    out[o + 3] = on ? ALPHA_OPAQUE : paperAlpha;
  }
  return out;
};
