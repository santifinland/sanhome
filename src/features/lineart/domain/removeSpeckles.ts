import type { EdgeMask } from "./types";

/** Clears every 8-connected stroke with fewer than minPixels pixels; returns a new mask. */
export const removeSpeckles = (mask: EdgeMask, minPixels: number): EdgeMask => {
  if (minPixels <= 1) return mask;
  const { width: w, height: h } = mask;
  const out = mask.pixels.slice();
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const component: number[] = [];
  for (let start = 0; start < out.length; start++) {
    if (!out[start] || seen[start]) continue;
    component.length = 0;
    seen[start] = 1;
    stack.push(start);
    for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
      component.push(i);
      const x = i % w;
      const y = (i - x) / w;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const j = yy * w + xx;
          if (out[j] && !seen[j]) {
            seen[j] = 1;
            stack.push(j);
          }
        }
      }
    }
    if (component.length < minPixels) for (const i of component) out[i] = 0;
  }
  return { width: w, height: h, pixels: out };
};
