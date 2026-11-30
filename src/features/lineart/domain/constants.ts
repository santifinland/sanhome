import type { LineSettings, Rgb } from "./types";

/** Range and default of a numeric control. */
export type RangeSpec = Readonly<{ min: number; max: number; step: number }>;

export const RANGES = {
  blurSigma: { min: 0.6, max: 4, step: 0.1 },
  sensitivity: { min: 1, max: 100, step: 1 },
  minSpecklePx: { min: 0, max: 300, step: 5 },
  minLinePx: { min: 10, max: 150, step: 5 },
  thickness: { min: 0, max: 3, step: 1 },
  workingSizePx: { min: 600, max: 2400, step: 100 },
} as const satisfies Record<string, RangeSpec>;

export const DEFAULT_SETTINGS: LineSettings = {
  mode: "plan",
  style: "technical",
  blurSigma: 1.6,
  sensitivity: 70,
  minSpecklePx: 40,
  straightOnly: true,
  minLinePx: 45,
  thickness: 1,
  workingSizePx: 1400,
  blueInk: false,
  transparentBackground: false,
};

export type PresetName = "cleanPlan" | "fineDetail";

/** A preset only touches the drawing controls; ink, background and resolution stay as the user set them. */
export type Preset = Pick<LineSettings, "style" | "blurSigma" | "sensitivity" | "minSpecklePx" | "straightOnly" | "minLinePx" | "thickness">;

export const PRESETS: Readonly<Record<PresetName, Preset>> = {
  cleanPlan: { style: "technical", blurSigma: 2.2, sensitivity: 60, minSpecklePx: 80, straightOnly: true, minLinePx: 70, thickness: 1 },
  fineDetail: { style: "both", blurSigma: 1.2, sensitivity: 75, minSpecklePx: 15, straightOnly: false, minLinePx: 45, thickness: 0 },
};

export const INK = {
  black: { r: 17, g: 19, b: 24 },
  blueprint: { r: 31, g: 79, b: 209 },
  paper: { r: 255, g: 255, b: 255 },
} as const satisfies Record<string, Rgb>;

export const ALPHA_OPAQUE = 255;
export const ALPHA_CLEAR = 0;
export const CHANNEL_MAX = 255;
export const RGBA_CHANNELS = 4;

/** ITU-R BT.601 luma weights. */
export const LUMA = { r: 0.299, g: 0.587, b: 0.114 } as const;

/** A Gaussian kernel covers ±3 sigma (99.7 % of its weight). */
export const GAUSSIAN_RADIUS_SIGMAS = 3;

/** Smallest working image side, so 3×3 neighbourhoods always exist. */
export const MIN_WORKING_SIDE_PX = 3;

/** Canny hysteresis: high = HIGH_BASE * (1 - s)^HIGH_EXPONENT + HIGH_FLOOR on 0..1 gradients; low = high * LOW_RATIO. */
export const CANNY = { highBase: 0.42, highExponent: 1.6, highFloor: 0.02, lowRatio: 0.4 } as const;

/** Difference of Gaussians: sigmas are blurSigma * SIGMA_SCALE and that times SIGMA_RATIO (≈ Laplacian of Gaussian). */
export const SKETCH = { sigmaScale: 0.6, sigmaRatio: 1.6, thresholdBase: 0.045, thresholdExponent: 1.4, thresholdFloor: 0.002 } as const;

/** Sensitivity slider maximum, used to normalise it to 0..1. */
export const SENSITIVITY_SCALE = 100;

/** Pixel-sized settings are expressed for a 1400×1000 px image and scaled to the working image:
 *  lengths by its longest side, areas by its pixel count. */
export const REFERENCE_SIDE_PX = 1400;
export const REFERENCE_AREA_PX = 1400 * 1000;

/** Contrast normalisation (see normalizeContrast): log offset and noise floor in 0..1 log-luminance units,
 *  pre-blur sigma in working-image pixels, local window sigma in reference-image pixels (scaled like lengths). */
export const CONTRAST = { logEpsilon: 0.02, preBlurSigma: 1, localSigmaPx: 12, noiseFloor: 0.02 } as const;

/** Straight-stroke filter: directions tried every angleStepDeg, an edge pixel counts within angleToleranceDeg. */
export const STRAIGHT = { angleStepDeg: 4, angleToleranceDeg: 25, maxGapPx: 3 } as const;

/**
 * Elevation drawing (see drawElevation). Units:
 *  - *Deg: degrees;
 *  - *Px: pixels of a reference-sized image (REFERENCE_SIDE_PX), scaled by the rectified image's longest side;
 *  - *Frac: fraction of the furniture's width or height (or of its longest side for barGapFrac);
 *  - *Cover: fraction of a cell's or band's length backed by edge evidence;
 *  - houghMinVotesFrac: fraction of the image length; fieldMinVotesFrac: fraction of the strongest line's votes; minFill: evidence pixels per pixel of a merged segment.
 */
export const ELEVATION = {
  houghMaxTiltDeg: 12,
  houghStepDeg: 0.25,
  houghMinVotesFrac: 0.08,
  houghPeakRadius: 3,
  fieldMinVotesFrac: 0.3,
  fieldIterations: 4,
  fieldOutlierFactor: 2.5,
  fieldMinResidual: 0.004,
  axisToleranceDeg: 20,
  runMinPx: 6,
  runGapPx: 4,
  joinGapPx: 14,
  mergeAcrossPx: 2,
  minSegmentPx: 40,
  minFill: 0.5,
  profileSmoothPx: 2,
  railFrac: 0.35,
  railSeparationPx: 6,
  barGapFrac: 0.025,
  edgeCoverFrac: 0.3,
  stileCover: 0.3,
  weakStileCover: 0.05,
  oversizeCell: 1.6,
  snapPx: 8,
  insetCover: 0.15,
  insetSeparationPx: 3,
  minPanelPx: 4,
  similarBandFrac: 0.1,
} as const;

/** Furniture silhouette clean-up, in pixels of the working image. */
export const SILHOUETTE = { closeRadiusPx: 6, growPx: 3 } as const;

/** The drawing is cropped to the furniture frame plus this fraction of the frame's size on each side. */
export const CROP_MARGIN = 0.03;

/** Longest side of the image the segmentation model sees (SAM works at 1024 px). */
export const SEGMENT_SIDE_PX = 1024;

/** Delay after the last control change before tracing again, in milliseconds. */
export const TRACE_DEBOUNCE_MS = 140;

export const PNG_MIME = "image/png";
