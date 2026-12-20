import type { EdgeMask } from "./types";

/** Offsets of a disc of the given radius; the "+ radius" slack rounds the disc so radius 1 gives a 3×3 square. */
const discOffsets = (radius: number): ReadonlyArray<readonly [number, number]> =>
  Array.from({ length: (2 * radius + 1) ** 2 }, (_, k): [number, number] => [(k % (2 * radius + 1)) - radius, Math.floor(k / (2 * radius + 1)) - radius]).filter(
    ([dx, dy]) => dx * dx + dy * dy <= radius * radius + radius,
  );

/** Morphological dilation by a disc; returns a new mask. */
export const thickenLines = (mask: EdgeMask, radius: number): EdgeMask => {
  if (radius <= 0) return mask;
  const { width: w, height: h, pixels } = mask;
  const out = new Uint8Array(w * h);
  const disc = discOffsets(radius);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!pixels[y * w + x]) continue;
      for (const [dx, dy] of disc) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) out[yy * w + xx] = 1;
      }
    }
  }
  return { width: w, height: h, pixels: out };
};
