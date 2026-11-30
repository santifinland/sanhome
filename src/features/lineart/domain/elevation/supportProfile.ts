import type { AxisRun, Bar } from "./types";

/** Total length of lines at each position across the axis, smoothed over ±smooth positions. */
export const supportProfile = (runs: ReadonlyArray<AxisRun>, size: number, smooth: number): Float32Array => {
  const raw = new Float32Array(size);
  for (const r of runs) {
    const k = Math.round(r.at);
    if (k >= 0 && k < size) raw[k] = (raw[k] ?? 0) + r.to - r.from;
  }
  const radius = Math.round(smooth);
  return Float32Array.from(raw, (_, i) => {
    let sum = 0;
    for (let d = -radius; d <= radius; d++) sum += raw[i + d] ?? 0;
    return sum;
  });
};

/** Positions where the profile reaches at least min and is the highest within ±separation (the first of equals wins). */
export const profilePeaks = (profile: Float32Array, min: number, separation: number): ReadonlyArray<number> => {
  const radius = Math.max(1, Math.round(separation));
  const peaks: number[] = [];
  profile.forEach((v, i) => {
    if (v < min) return;
    for (let d = -radius; d <= radius; d++) {
      const other = profile[i + d] ?? 0;
      if (other > v || (other === v && d < 0)) return;
    }
    peaks.push(i);
  });
  return peaks;
};

/** Groups sorted line positions closer than gap into bars: the mouldings of one rail or stile. */
export const groupBars = (lines: ReadonlyArray<number>, gap: number): ReadonlyArray<Bar> =>
  lines.reduce<Bar[]>((bars, line) => {
    const last = bars.at(-1);
    if (last && line - last.to <= gap) return [...bars.slice(0, -1), { from: last.from, to: line, lines: [...last.lines, line] }];
    return [...bars, { from: line, to: line, lines: [line] }];
  }, []);

/** Length of the runs on positions from..to (across), clipped to start..end (along). */
export const coverage = (runs: ReadonlyArray<AxisRun>, from: number, to: number, start: number, end: number): number =>
  runs.reduce((sum, r) => (r.at >= from && r.at <= to ? sum + Math.max(0, Math.min(r.to, end) - Math.max(r.from, start)) : sum), 0);
