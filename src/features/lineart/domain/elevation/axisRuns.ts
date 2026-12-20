import { ELEVATION } from "../constants";
import type { EdgeMask, GrayImage } from "../types";
import type { Axis, AxisRun } from "./types";

const DEG_TO_RAD = Math.PI / 180;
/** Distance between neighbouring pixels of a line. */
const ADJACENT_PX = 1;

/**
 * Runs of edge pixels along each row (horizontal) or column (vertical) of an upright image, counting only pixels whose
 * own edge runs along that axis (gradient within ELEVATION.axisToleranceDeg of the perpendicular) and lie in the region.
 * Gaps up to runGapPx are bridged; runs shorter than runMinPx are noise. Lengths scale with `scale`.
 */
export const axisRuns = (edges: EdgeMask, image: GrayImage, region: EdgeMask, axis: Axis, scale: number): ReadonlyArray<AxisRun> => {
  const { width: w, height: h } = edges;
  const horizontal = axis === "horizontal";
  const tolerance = Math.tan(ELEVATION.axisToleranceDeg * DEG_TO_RAD);
  const g = image.pixels;
  const along = horizontal ? w : h;
  const across = horizontal ? h : w;
  // Neighbouring pixels are 1 px apart: on small images the scaled gap drops below that and would break every run.
  const gap = Math.max(ADJACENT_PX, ELEVATION.runGapPx * scale);
  const minLength = ELEVATION.runMinPx * scale;
  const runs: AxisRun[] = [];
  for (let c = 1; c < across - 1; c++) {
    let from = -1;
    let last = -1;
    let weight = 0;
    const flush = (): void => {
      if (from >= 0 && last - from + 1 >= minLength) runs.push({ at: c, from, to: last, weight });
      from = -1;
      weight = 0;
    };
    for (let s = 1; s < along - 1; s++) {
      const i = horizontal ? c * w + s : s * w + c;
      if (!edges.pixels[i] || !region.pixels[i]) continue;
      const gx = (g[i + 1] ?? 0) - (g[i - 1] ?? 0);
      const gy = (g[i + w] ?? 0) - (g[i - w] ?? 0);
      if (horizontal ? Math.abs(gx) > Math.abs(gy) * tolerance : Math.abs(gy) > Math.abs(gx) * tolerance) continue;
      if (from < 0 || s - last > gap) {
        flush();
        from = s;
      }
      last = s;
      weight++;
    }
    flush();
  }
  return runs;
};

type Merging = { at: number; from: number; to: number; weight: number };

/**
 * Joins runs on neighbouring rows (within mergeAcrossPx) that overlap or nearly touch (within joinGapPx) into one line,
 * at their weighted mean position, until nothing changes. Keeps lines at least minSegmentPx long and filled with evidence
 * to at least minFill, so scattered dots along a row do not add up to a line.
 */
export const mergeRuns = (runs: ReadonlyArray<AxisRun>, scale: number): ReadonlyArray<AxisRun> => {
  const across = ELEVATION.mergeAcrossPx * scale;
  const join = ELEVATION.joinGapPx * scale;
  let current: Merging[] = [...runs].sort((a, b) => a.at - b.at || a.from - b.from).map((r) => ({ ...r }));
  for (let changed = true; changed; ) {
    changed = false;
    const merged: Merging[] = [];
    for (const r of current) {
      const into = merged.find((m) => Math.abs(m.at - r.at) <= across && r.from <= m.to + join && m.from <= r.to + join);
      if (!into) {
        merged.push({ ...r });
        continue;
      }
      const weight = into.weight + r.weight;
      into.at = (into.at * into.weight + r.at * r.weight) / weight;
      into.from = Math.min(into.from, r.from);
      into.to = Math.max(into.to, r.to);
      into.weight = weight;
      changed = true;
    }
    current = merged;
  }
  return current.filter((r) => r.to - r.from >= ELEVATION.minSegmentPx * scale && r.weight >= ELEVATION.minFill * (r.to - r.from));
};
