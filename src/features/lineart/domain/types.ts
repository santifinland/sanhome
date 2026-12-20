/** How the furniture is drawn: as a clean front elevation of its rails, stiles and panels, or traced from the photo's edges. */
export type DrawingMode = "plan" | "trace";

/** Which edge detector draws the lines when tracing. */
export type EdgeStyle = "technical" | "sketch" | "both";

/** Everything the user can tune; immutable, one value per control. */
export type LineSettings = Readonly<{
  mode: DrawingMode;
  style: EdgeStyle;
  /** Smoothing after contrast normalisation, Gaussian sigma in working-image pixels. */
  blurSigma: number;
  /** 1..100: higher keeps fainter edges. */
  sensitivity: number;
  /** Smallest stroke kept, in pixels of a reference-sized image (see REFERENCE_AREA_PX). */
  minSpecklePx: number;
  /** Keep only straight strokes (furniture members), dropping curved clutter and texture. */
  straightOnly: boolean;
  /** Shortest straight stroke kept, in pixels of a reference-sized image (see REFERENCE_SIDE_PX). */
  minLinePx: number;
  /** Dilation radius, in working-image pixels. */
  thickness: number;
  /** Longest side of the working image, in pixels. */
  workingSizePx: number;
  blueInk: boolean;
  transparentBackground: boolean;
}>;

/** Luminance in 0..1, row-major. */
export type GrayImage = Readonly<{ width: number; height: number; pixels: Float32Array }>;

/** 1 where set, 0 elsewhere, row-major: lines, or the furniture silhouette. */
export type EdgeMask = Readonly<{ width: number; height: number; pixels: Uint8Array }>;

export type Size = Readonly<{ width: number; height: number }>;

export type Rgb = Readonly<{ r: number; g: number; b: number }>;

/** A position on the photo as fractions of its width and height (0..1), independent of any resolution. */
export type PhotoPoint = Readonly<{ x: number; y: number }>;

export type PhotoRect = Readonly<{ left: number; top: number; right: number; bottom: number }>;

/** Where the user says the furniture is: a frame around it, plus taps that add (include) or remove areas. */
export type FurnitureSelection = Readonly<{
  frame: PhotoRect;
  taps: ReadonlyArray<Readonly<{ at: PhotoPoint; include: boolean }>>;
}>;
