import { ELEVATION } from "../constants";
import type { EdgeMask } from "../types";
import type { Axis, AxisLine } from "./types";

const DEG_TO_RAD = Math.PI / 180;

/**
 * Hough transform restricted to lines within ELEVATION.houghMaxTiltDeg of the axis: each edge pixel votes for every
 * (slope, position) through it, and local vote peaks are the lines. Position is measured across the axis where the line
 * crosses the image centre, so it stays meaningful for any slope.
 */
export const axisLines = (edges: EdgeMask, axis: Axis): ReadonlyArray<AxisLine> => {
  const { width: w, height: h } = edges;
  const horizontal = axis === "horizontal";
  const steps = Math.round((2 * ELEVATION.houghMaxTiltDeg) / ELEVATION.houghStepDeg) + 1;
  const slopes = Float64Array.from({ length: steps }, (_, k) => Math.tan((-ELEVATION.houghMaxTiltDeg + k * ELEVATION.houghStepDeg) * DEG_TO_RAD));
  const along = horizontal ? w : h;
  const across = horizontal ? h : w;
  const centre = along / 2;
  const votes = new Int32Array(steps * across);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!edges.pixels[y * w + x]) continue;
      const a = (horizontal ? x : y) - centre;
      const b = horizontal ? y : x;
      for (let k = 0; k < steps; k++) {
        const p = Math.round(b - a * (slopes[k] ?? 0));
        if (p >= 0 && p < across) votes[k * across + p] = (votes[k * across + p] ?? 0) + 1;
      }
    }
  }
  const at = (k: number, p: number): number => (k >= 0 && k < steps && p >= 0 && p < across ? (votes[k * across + p] ?? 0) : 0);
  const isPeak = (k: number, p: number, v: number): boolean => {
    const r = ELEVATION.houghPeakRadius;
    for (let dk = -r; dk <= r; dk++) {
      for (let dp = -r; dp <= r; dp++) {
        // Every cell of a plateau counts: picking one end of it would bias the slopes one way.
        if (at(k + dk, p + dp) > v) return false;
      }
    }
    return true;
  };
  const minVotes = along * ELEVATION.houghMinVotesFrac;
  const lines: AxisLine[] = [];
  for (let k = 0; k < steps; k++) {
    for (let p = 0; p < across; p++) {
      const v = at(k, p);
      if (v >= minVotes && isPeak(k, p, v)) lines.push({ position: p, slope: slopes[k] ?? 0, votes: v });
    }
  }
  return lines;
};
