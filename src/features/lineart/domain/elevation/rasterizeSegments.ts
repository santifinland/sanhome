import type { EdgeMask, Size } from "../types";
import type { Segment } from "./types";

/** One-pixel lines on a blank mask (DDA: one step per pixel along the longer extent), clipped to the mask. */
export const rasterizeSegments = (segments: ReadonlyArray<Segment>, size: Size): EdgeMask => {
  const { width: w, height: h } = size;
  const pixels = new Uint8Array(w * h);
  for (const { x1, y1, x2, y2 } of segments) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x1 + ((x2 - x1) * k) / steps);
      const y = Math.round(y1 + ((y2 - y1) * k) / steps);
      if (x >= 0 && y >= 0 && x < w && y < h) pixels[y * w + x] = 1;
    }
  }
  return { width: w, height: h, pixels };
};
